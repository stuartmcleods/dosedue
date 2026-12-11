import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Muted, styles as ui } from '@/components/ui';
import { addDays, dayKey, niceDate, startOfDay, weekdayShort } from '@/lib/dates';
import { ensurePermission } from '@/lib/notifications';
import { CATEGORY_LABELS, PRESETS, Preset } from '@/lib/presets';
import { formatDose, scheduleLabel } from '@/lib/schedule';
import { useStore } from '@/lib/store';
import { categoryColors, colors } from '@/lib/theme';
import { Category, Settings } from '@/lib/types';
import { formatWeight, toKg } from '@/lib/weight';

// A short quiz, one question per screen, ending on a personalised plan and
// then the paywall. Same pattern as Pep AI and PeptIQ.
const GOALS = ['Lose weight', 'Stay consistent', 'Manage side effects', 'Optimise my TRT', 'Track my peptide stack'];
const STRUGGLES = ['Forgetting doses', 'Side effects', 'Running out', 'Cost', 'Knowing if it works'];
const STEPS = 8;

export default function Onboarding() {
  const { ready } = useStore();
  return ready ? <Quiz /> : null;
}

function Quiz() {
  const insets = useSafeAreaInsets();
  const { data, saveMed, addWeight, updateSettings, loadDemo } = useStore();
  const [step, setStep] = useState(0);
  const [cats, setCats] = useState<Category[]>([]);
  const [preset, setPreset] = useState<Preset | null>(null);
  const [customName, setCustomName] = useState('');
  const [dose, setDose] = useState('');
  const [nextDay, setNextDay] = useState(0); // days from today
  const [time, setTime] = useState('09:00');
  const [goal, setGoal] = useState<string | null>(null);
  const [unit, setUnit] = useState<Settings['weightUnit']>('st');
  const [w1, setW1] = useState('');
  const [w1lb, setW1lb] = useState('');
  const [w2, setW2] = useState('');
  const [w2lb, setW2lb] = useState('');
  const [struggle, setStruggle] = useState<string | null>(null);

  const nowKg = parseFloat(w1) > 0 ? toKg(parseFloat(w1), unit, parseFloat(w1lb) || 0) : undefined;
  const goalKg = parseFloat(w2) > 0 ? toKg(parseFloat(w2), unit, parseFloat(w2lb) || 0) : undefined;
  const doseNum = parseFloat(dose.replace(',', '.'));
  const medName = preset && (preset.key === 'peptide' || preset.key === 'other') ? customName.trim() : preset?.name ?? '';
  const firstDose = addDays(startOfDay(new Date()), nextDay);
  const weighsIn = cats.includes('glp1-injection') || cats.includes('glp1-tablet');

  const canNext = [
    true,
    cats.length > 0,
    !!preset && medName.length > 0 && doseNum > 0,
    /^\d{1,2}:\d{2}$/.test(time),
    !!goal,
    true, // weight is optional
    !!struggle,
    true,
    true,
  ][step];

  const next = () => setStep((s) => Math.min(s + 1, STEPS));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const finish = async (withReminders: boolean) => {
    if (withReminders) await ensurePermission();
    if (preset) {
      saveMed({
        name: medName,
        compound: preset.compound || undefined,
        category: preset.category,
        form: preset.form,
        dose: doseNum,
        unit: preset.unit,
        schedule: preset.schedule,
        time: time.padStart(5, '0'),
        startDate: dayKey(firstDose),
        halfLifeHours: preset.halfLifeHours,
        dosesLeft: preset.dosesPerPack,
        reminders: withReminders,
      });
    }
    if (nowKg) addWeight({ date: dayKey(), kg: Math.round(nowKg * 10) / 10 });
    updateSettings({
      weightUnit: unit,
      goalKg: goalKg ? Math.round(goalKg * 10) / 10 : data.settings.goalKg,
      goal: goal ?? undefined,
      struggle: struggle ?? undefined,
      disclaimerAccepted: true,
      onboarded: true,
    });
    next();
  };

  const plan = useMemo(() => {
    const lines: string[] = [];
    if (preset) {
      lines.push(`${medName} ${formatDose(doseNum || 0)} ${preset.unit}, ${scheduleLabel(preset.schedule).toLowerCase()}`);
      lines.push(`First reminder: ${niceDate(firstDose)} at ${time}`);
    }
    if (nowKg && goalKg && nowKg > goalKg) {
      // No outcome promises: just the gap and what we'll track
      lines.push(`${formatWeight(nowKg - goalKg, unit)} to your goal, charted against every dose`);
    }
    if (struggle === 'Forgetting doses') lines.push('Reminders on every dose, so you never miss one');
    if (struggle === 'Side effects') lines.push('A side-effect log to spot patterns and show your prescriber');
    if (struggle === 'Running out') lines.push('Stock countdown with a reorder warning 2 doses early');
    if (struggle === 'Cost') lines.push('Prices from registered UK pharmacies, compared on AllDoses');
    if (struggle === 'Knowing if it works') lines.push('Weight trend and estimated levels side by side');
    return lines;
  }, [preset, medName, doseNum, firstDose, time, nowKg, goalKg, struggle, unit]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 16 }}>
      <View style={{ width: '100%', maxWidth: 560, alignSelf: 'center', flex: 1, paddingHorizontal: 20 }}>
        {step > 0 && step < STEPS && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <Pressable onPress={back} hitSlop={12}><Text style={{ color: colors.primary, fontWeight: '700', fontSize: 16 }}>‹ Back</Text></Pressable>
            <View style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.line }}>
              <View style={{ width: `${(step / (STEPS - 1)) * 100}%`, height: 6, borderRadius: 3, backgroundColor: colors.primary }} />
            </View>
          </View>
        )}

        <View style={{ flex: 1 }}>
          {step === 0 && (
            <View style={{ flex: 1, justifyContent: 'center' }}>
              <Text style={{ fontSize: 44, fontWeight: '800', color: colors.primary, letterSpacing: -1.2 }}>DoseDue</Text>
              <Text style={{ fontSize: 24, fontWeight: '700', color: colors.ink, marginTop: 8, lineHeight: 30 }}>
                Never miss a jab, pill or pin again.
              </Text>
              <Muted style={{ marginTop: 12, fontSize: 16, lineHeight: 23 }}>
                Reminders, a dose log, injection sites, stock and weight for GLP-1s, TRT and peptides. Built in the UK.
              </Muted>
            </View>
          )}

          {step === 1 && (
            <Question title="What are you taking?" sub="Pick all that apply.">
              {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
                <Option key={c} label={LONG_LABELS[c]} active={cats.includes(c)} color={categoryColors[c]}
                  onPress={() => setCats(cats.includes(c) ? cats.filter((x) => x !== c) : [...cats, c])} />
              ))}
            </Question>
          )}

          {step === 2 && (
            <Question title="Which one, and what dose?" sub="Start with your main one. You can add more later.">
              <View style={ui.chipRow}>
                {PRESETS.filter((p) => cats.includes(p.category)).map((p) => (
                  <Pressable key={p.key} onPress={() => { setPreset(p); setDose(p.doses.length ? formatDose(p.doses[0]) : ''); }}
                    style={[ui.chip, preset?.key === p.key && { backgroundColor: categoryColors[p.category], borderColor: categoryColors[p.category] }]}>
                    <Text style={[ui.chipText, preset?.key === p.key && { color: '#fff' }]}>{p.name}</Text>
                  </Pressable>
                ))}
              </View>
              {preset && (preset.key === 'peptide' || preset.key === 'other') && (
                <TextInput style={[ui.input, { marginBottom: 12 }]} placeholder="Name, e.g. BPC-157" placeholderTextColor={colors.inkFaint}
                  value={customName} onChangeText={setCustomName} />
              )}
              {preset && (
                <>
                  <Text style={ui.label}>Current dose ({preset.unit})</Text>
                  {preset.doses.length > 0 && (
                    <View style={ui.chipRow}>
                      {preset.doses.map((d) => (
                        <Pressable key={d} onPress={() => setDose(formatDose(d))} style={[ui.chip, doseNum === d && { backgroundColor: colors.primary, borderColor: colors.primary }]}>
                          <Text style={[ui.chipText, doseNum === d && { color: '#fff' }]}>{formatDose(d)} {preset.unit}</Text>
                        </Pressable>
                      ))}
                    </View>
                  )}
                  <TextInput style={ui.input} keyboardType="decimal-pad" value={dose} onChangeText={setDose} placeholder="Your dose" placeholderTextColor={colors.inkFaint} />
                </>
              )}
            </Question>
          )}

          {step === 3 && (
            <Question title="When is your next dose?" sub="We'll remind you then, and work out the rest.">
              <View style={ui.chipRow}>
                {[0, 1, 2, 3, 4, 5, 6].map((d) => {
                  const day = addDays(new Date(), d);
                  const label = d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : `${weekdayShort(day.getDay())} ${day.getDate()}`;
                  return (
                    <Pressable key={d} onPress={() => setNextDay(d)} style={[ui.chip, nextDay === d && { backgroundColor: colors.primary, borderColor: colors.primary }]}>
                      <Text style={[ui.chipText, nextDay === d && { color: '#fff' }]}>{label}</Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={ui.label}>Time</Text>
              <TextInput style={ui.input} value={time} onChangeText={setTime} placeholder="09:00" placeholderTextColor={colors.inkFaint} />
            </Question>
          )}

          {step === 4 && (
            <Question title="What's your main goal?">
              {GOALS.map((g) => <Option key={g} label={g} active={goal === g} onPress={() => setGoal(g)} />)}
            </Question>
          )}

          {step === 5 && (
            <Question title={weighsIn ? "Where are you now, and where's your goal?" : 'Want to track your weight too?'} sub="Optional. Only stored on your phone.">
              <View style={ui.chipRow}>
                {(['st', 'kg', 'lb'] as const).map((u) => (
                  <Pressable key={u} onPress={() => setUnit(u)} style={[ui.chip, unit === u && { backgroundColor: colors.primary, borderColor: colors.primary }]}>
                    <Text style={[ui.chipText, unit === u && { color: '#fff' }]}>{u === 'st' ? 'Stone' : u}</Text>
                  </Pressable>
                ))}
              </View>
              <WeightRow label="Current weight" unit={unit} a={w1} b={w1lb} setA={setW1} setB={setW1lb} />
              <WeightRow label="Goal weight" unit={unit} a={w2} b={w2lb} setA={setW2} setB={setW2lb} />
            </Question>
          )}

          {step === 6 && (
            <Question title="What's hardest right now?">
              {STRUGGLES.map((s) => <Option key={s} label={s} active={struggle === s} onPress={() => setStruggle(s)} />)}
            </Question>
          )}

          {step === 7 && (
            <Question title="Stay on schedule" sub="Turn on reminders so DoseDue can tell you when each dose is due.">
              <View style={{ backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.line, padding: 16, marginTop: 4 }}>
                <Text style={{ fontWeight: '700', color: colors.ink }}>A quick note</Text>
                <Muted style={{ marginTop: 6 }}>
                  DoseDue records what your prescriber or pharmacist has told you to take. It doesn't give medical advice or tell
                  you what dose to use. Always follow your prescription.
                </Muted>
              </View>
            </Question>
          )}

          {step === 8 && (
            <View style={{ flex: 1, justifyContent: 'center' }}>
              <Text style={{ fontSize: 30, fontWeight: '800', color: colors.ink, letterSpacing: -0.6 }}>Your plan is ready</Text>
              <View style={{ marginTop: 18, gap: 12 }}>
                {plan.map((l) => (
                  <View key={l} style={{ flexDirection: 'row', gap: 10 }}>
                    <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 16 }}>✓</Text>
                    <Text style={{ flex: 1, color: colors.ink, fontSize: 16, lineHeight: 22 }}>{l}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>

        {step === 0 && (
          <>
            <Button title="Get started" onPress={next} />
            <Pressable onPress={() => { loadDemo(); router.replace('/'); }} style={{ alignSelf: 'center', marginTop: 14 }}>
              <Text style={{ color: colors.inkSoft, fontWeight: '600' }}>Just looking? Explore with sample data</Text>
            </Pressable>
          </>
        )}
        {step > 0 && step < 7 && <Button title={step === 5 && !w1 ? 'Skip' : 'Continue'} onPress={next} disabled={!canNext} />}
        {step === 7 && (
          <>
            <Button title="Turn on reminders" onPress={() => finish(true)} />
            <Pressable onPress={() => finish(false)} style={{ alignSelf: 'center', marginTop: 14 }}>
              <Text style={{ color: colors.inkSoft, fontWeight: '600' }}>Not now</Text>
            </Pressable>
          </>
        )}
        {step === 8 && <Button title="Continue" onPress={() => { router.replace('/'); router.push('/paywall'); }} />}
      </View>
    </View>
  );
}

const LONG_LABELS: Record<Category, string> = {
  'glp1-injection': 'GLP-1 jab (Mounjaro, Wegovy…)',
  'glp1-tablet': 'GLP-1 tablet (Wegovy pill, Foundayo…)',
  trt: 'TRT (testosterone)',
  peptide: 'Peptides',
  other: 'Something else',
};

function Question({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <View>
      <Text style={{ fontSize: 26, fontWeight: '800', color: colors.ink, letterSpacing: -0.5, lineHeight: 32 }}>{title}</Text>
      {sub ? <Muted style={{ marginTop: 6, fontSize: 15 }}>{sub}</Muted> : null}
      <View style={{ marginTop: 20, gap: 10 }}>{children}</View>
    </View>
  );
}

function Option({ label, active, onPress, color = colors.primary }: { label: string; active: boolean; onPress: () => void; color?: string }) {
  return (
    <Pressable onPress={onPress}
      style={{ borderWidth: 2, borderColor: active ? color : colors.line, backgroundColor: colors.card, borderRadius: 14, paddingVertical: 15, paddingHorizontal: 16 }}>
      <Text style={{ fontSize: 16, fontWeight: '700', color: colors.ink }}>{label}</Text>
    </Pressable>
  );
}

function WeightRow({ label, unit, a, b, setA, setB }: { label: string; unit: Settings['weightUnit']; a: string; b: string; setA: (v: string) => void; setB: (v: string) => void }) {
  return (
    <View>
      <Text style={ui.label}>{label}</Text>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <TextInput style={[ui.input, { flex: 1, minWidth: 0, width: 0 }]} keyboardType="decimal-pad" value={a} onChangeText={setA}
          placeholder={unit === 'st' ? 'Stone' : unit} placeholderTextColor={colors.inkFaint} />
        {unit === 'st' && (
          <TextInput style={[ui.input, { flex: 1, minWidth: 0, width: 0 }]} keyboardType="decimal-pad" value={b} onChangeText={setB} placeholder="lb" placeholderTextColor={colors.inkFaint} />
        )}
      </View>
    </View>
  );
}
