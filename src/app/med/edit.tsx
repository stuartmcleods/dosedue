import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';
import { Button, Card, Chip, ChipRow, Field, Label, Muted, Screen } from '@/components/ui';
import { dayKey, weekdayShort } from '@/lib/dates';
import { ensurePermission } from '@/lib/notifications';
import { CATEGORY_LABELS, PRESETS, Preset } from '@/lib/presets';
import { formatDose } from '@/lib/schedule';
import { useStore } from '@/lib/store';
import { categoryColors, colors } from '@/lib/theme';
import { Category, Form, Medication, Schedule, Unit } from '@/lib/types';

const UNITS: Unit[] = ['mg', 'mcg', 'ml', 'IU', 'units', 'pumps'];
const FORMS: { key: Form; label: string }[] = [
  { key: 'injection', label: 'Injection' },
  { key: 'tablet', label: 'Tablet' },
  { key: 'topical', label: 'Gel / other' },
];

export default function EditMedScreen() {
  const { ready } = useStore();
  return ready ? <EditMed /> : null;
}

function EditMed() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data, saveMed, deleteMed } = useStore();
  const existing = data.meds.find((m) => m.id === id);
  const [preset, setPreset] = useState<Preset | null>(existing ? PRESETS.find((p) => p.name === existing.name) ?? null : null);
  const [picked, setPicked] = useState(!!existing);

  const [name, setName] = useState(existing?.name ?? '');
  const [compound, setCompound] = useState(existing?.compound ?? '');
  const [category, setCategory] = useState<Category>(existing?.category ?? 'glp1-injection');
  const [form, setForm] = useState<Form>(existing?.form ?? 'injection');
  const [dose, setDose] = useState(existing ? formatDose(existing.dose) : '');
  const [unit, setUnit] = useState<Unit>(existing?.unit ?? 'mg');
  const [schedule, setSchedule] = useState<Schedule>(existing?.schedule ?? { type: 'interval', days: 7 });
  const [time, setTime] = useState(existing?.time ?? '09:00');
  const [startDate, setStartDate] = useState(existing?.startDate ?? dayKey());
  const [stock, setStock] = useState(existing?.dosesLeft !== undefined ? String(existing.dosesLeft) : '');
  const [conc, setConc] = useState(existing?.concentrationMgPerMl ? String(existing.concentrationMgPerMl) : '');
  const [supplier, setSupplier] = useState(existing?.supplier ?? '');
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [reminders, setReminders] = useState(existing?.reminders ?? true);
  const [halfLife, setHalfLife] = useState(existing?.halfLifeHours);

  const choose = (p: Preset) => {
    setPreset(p);
    setPicked(true);
    setName(p.key === 'peptide' || p.key === 'other' ? '' : p.name);
    setCompound(p.compound);
    setCategory(p.category);
    setForm(p.form);
    setUnit(p.unit);
    setSchedule(p.schedule);
    setHalfLife(p.halfLifeHours);
    setDose(p.doses.length ? formatDose(p.doses[0]) : '');
    setStock(p.dosesPerPack ? String(p.dosesPerPack) : '');
  };

  if (!picked) {
    return (
      <Screen>
        <Muted style={{ marginBottom: 14 }}>What are you taking? Pick one to pre-fill the details. You can change everything after.</Muted>
        {(['glp1-injection', 'glp1-tablet', 'trt', 'peptide', 'other'] as Category[]).map((cat) => (
          <View key={cat} style={{ marginBottom: 6 }}>
            <Label>{CATEGORY_LABELS[cat]}</Label>
            <ChipRow>
              {PRESETS.filter((p) => p.category === cat).map((p) => (
                <Chip key={p.key} label={p.name} onPress={() => choose(p)} color={categoryColors[cat]} />
              ))}
            </ChipRow>
          </View>
        ))}
      </Screen>
    );
  }

  const doseNum = parseFloat(dose.replace(',', '.'));
  const valid = name.trim().length > 0 && doseNum > 0 && /^\d{1,2}:\d{2}$/.test(time) && /^\d{4}-\d{2}-\d{2}$/.test(startDate);

  const save = async () => {
    if (reminders) await ensurePermission();
    const med: Omit<Medication, 'id' | 'createdAt'> & { id?: string } = {
      id: existing?.id,
      name: name.trim(),
      compound: compound.trim() || undefined,
      category,
      form,
      dose: doseNum,
      unit,
      schedule,
      time: time.padStart(5, '0'),
      startDate,
      halfLifeHours: halfLife,
      concentrationMgPerMl: parseFloat(conc) > 0 ? parseFloat(conc) : undefined,
      dosesLeft: stock.trim() !== '' && !isNaN(parseInt(stock, 10)) ? parseInt(stock, 10) : undefined,
      supplier: supplier.trim() || undefined,
      notes: notes.trim() || undefined,
      reminders,
    };
    saveMed(med);
    router.back();
  };

  const interval = schedule.type === 'interval' ? schedule.days : 0;
  const weekdays = schedule.type === 'weekdays' ? schedule.days : [];

  return (
    <Screen>
      {!existing && (
        <Pressable onPress={() => setPicked(false)} style={{ marginBottom: 12 }}>
          <Text style={{ color: colors.primary, fontWeight: '700' }}>‹ Choose a different medication</Text>
        </Pressable>
      )}
      <Field label="Name" value={name} onChangeText={setName} placeholder="e.g. BPC-157" />
      <Field label="Compound (optional)" value={compound} onChangeText={setCompound} placeholder="e.g. tirzepatide" />

      <Label>Type</Label>
      <ChipRow>
        {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
          <Chip key={c} label={CATEGORY_LABELS[c]} active={category === c} color={categoryColors[c]} onPress={() => setCategory(c)} />
        ))}
      </ChipRow>
      <Label>Form</Label>
      <ChipRow>
        {FORMS.map((f) => <Chip key={f.key} label={f.label} active={form === f.key} onPress={() => setForm(f.key)} />)}
      </ChipRow>

      <Label>Current dose</Label>
      {preset && preset.doses.length > 0 && (
        <ChipRow>
          {preset.doses.map((d) => (
            <Chip key={d} label={`${formatDose(d)} ${unit}`} active={doseNum === d} onPress={() => setDose(formatDose(d))} />
          ))}
        </ChipRow>
      )}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Field label="Amount" value={dose} onChangeText={setDose} keyboardType="decimal-pad" placeholder="e.g. 2.5" />
        </View>
        <View style={{ flex: 1.4 }}>
          <Label>Unit</Label>
          <ChipRow>
            {UNITS.map((u) => <Chip key={u} label={u} active={unit === u} onPress={() => setUnit(u)} />)}
          </ChipRow>
        </View>
      </View>

      <Label>How often</Label>
      <ChipRow>
        <Chip label="Every day" active={schedule.type === 'daily'} onPress={() => setSchedule({ type: 'daily' })} />
        <Chip label="Weekly" active={interval === 7} onPress={() => setSchedule({ type: 'interval', days: 7 })} />
        <Chip label="Every 2 weeks" active={interval === 14} onPress={() => setSchedule({ type: 'interval', days: 14 })} />
        <Chip label="Every X days" active={schedule.type === 'interval' && interval !== 7 && interval !== 14}
          onPress={() => setSchedule({ type: 'interval', days: 3 })} />
        <Chip label="Set days" active={schedule.type === 'weekdays'} onPress={() => setSchedule({ type: 'weekdays', days: [1, 4] })} />
      </ChipRow>
      {schedule.type === 'interval' && interval !== 7 && interval !== 14 && (
        <Field label="Every how many days?" value={String(interval)} keyboardType="number-pad"
          onChangeText={(t) => setSchedule({ type: 'interval', days: Math.max(1, parseInt(t, 10) || 1) })} />
      )}
      {schedule.type === 'weekdays' && (
        <ChipRow>
          {[1, 2, 3, 4, 5, 6, 0].map((d) => (
            <Chip key={d} label={weekdayShort(d)} active={weekdays.includes(d)}
              onPress={() => setSchedule({ type: 'weekdays', days: weekdays.includes(d) ? weekdays.filter((x) => x !== d) : [...weekdays, d] })} />
          ))}
        </ChipRow>
      )}

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Field label="Reminder time" value={time} onChangeText={setTime} placeholder="09:00" /></View>
        <View style={{ flex: 1 }}>
          <Field label={schedule.type === 'interval' ? 'First / next dose' : 'Start date'} value={startDate} onChangeText={setStartDate} placeholder="YYYY-MM-DD" />
        </View>
      </View>

      <Card style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontWeight: '700', color: colors.ink, fontSize: 16 }}>Reminders</Text>
          <Muted>Get a notification when a dose is due</Muted>
        </View>
        <Switch value={reminders} onValueChange={setReminders} trackColor={{ true: colors.primary, false: colors.line }} />
      </Card>

      <Label>Stock and supply (optional)</Label>
      <Field label="Doses left" value={stock} onChangeText={setStock} keyboardType="number-pad" placeholder="e.g. 4"
        hint="Counts down each time you log, and warns you when it's time to reorder." />
      {form === 'injection' && (
        <Field label="Vial concentration (mg per ml)" value={conc} onChangeText={setConc} keyboardType="decimal-pad"
          placeholder="e.g. 250" hint="For vials only. Shows your dose in ml and syringe units when you log." />
      )}
      <Field label="Pharmacy or clinic" value={supplier} onChangeText={setSupplier} placeholder="Where you get it" />
      <Field label="Notes" value={notes} onChangeText={setNotes} placeholder="Anything to remember" multiline />

      <Button title={existing ? 'Save changes' : 'Add medication'} onPress={save} disabled={!valid} />
      {existing && (
        <View style={{ marginTop: 10 }}>
          <Button title="Delete medication and its log" variant="danger" onPress={() => { deleteMed(existing.id); router.dismissAll(); }} />
        </View>
      )}
    </Screen>
  );
}
