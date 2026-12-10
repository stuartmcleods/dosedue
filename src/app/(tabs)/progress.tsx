import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { LineChart } from '@/components/LineChart';
import { Button, Card, Empty, H1, H2, Muted, Screen } from '@/components/ui';
import { niceDate, parseDay } from '@/lib/dates';
import { formatDose } from '@/lib/schedule';
import { useStore } from '@/lib/store';
import { milestones } from '@/lib/streaks';
import { categoryColors, colors } from '@/lib/theme';
import { formatDelta, formatWeight } from '@/lib/weight';

export default function Progress() {
  const { data, deleteWeight } = useStore();
  const { weights, settings } = data;
  const unit = settings.weightUnit;
  const conv = (kg: number) => (unit === 'kg' ? kg : kg * 2.20462);
  const first = weights[0];
  const last = weights[weights.length - 1];
  const lost = first && last ? last.kg - first.kg : 0;
  const pct = first && last ? (lost / first.kg) * 100 : 0;

  // Dose steps per medication (titration timeline)
  const steps = data.meds.map((m) => {
    const logs = data.logs.filter((l) => l.medId === m.id).sort((a, b) => a.takenAt.localeCompare(b.takenAt));
    const out: { dose: number; from: string }[] = [];
    for (const l of logs) if (!out.length || out[out.length - 1].dose !== l.dose) out.push({ dose: l.dose, from: l.takenAt });
    return { med: m, out };
  }).filter((s) => s.out.length > 0);

  const effects = new Map<string, number>();
  for (const l of data.logs) for (const e of l.sideEffects ?? []) effects.set(e, (effects.get(e) ?? 0) + 1);

  return (
    <Screen safeTop>
      <H1>Progress</H1>
      <H2 right={<Button small variant="ghost" title="+ Weight" onPress={() => router.push('/weight')} />}>Weight</H2>
      {weights.length === 0 ? (
        <Empty title="No weigh-ins yet" body="Weigh in once a week, same time of day, for the clearest trend."
          action={<Button title="Log weight" onPress={() => router.push('/weight')} />} />
      ) : (
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
            <Big label="Now" value={formatWeight(last.kg, unit)} />
            <Big label="Change" value={formatDelta(lost, unit)} color={lost <= 0 ? colors.primary : colors.red} />
            <Big label="%" value={`${pct > 0 ? '+' : ''}${pct.toFixed(1)}%`} />
          </View>
          <LineChart
            points={weights.map((w) => ({ x: parseDay(w.date).getTime(), y: conv(w.kg) }))}
            goalY={settings.goalKg ? conv(settings.goalKg) : undefined}
            formatY={(v) => v.toFixed(0)}
            labels={[niceDate(parseDay(first.date)), niceDate(parseDay(last.date))]}
          />
          {settings.goalKg ? (
            <Muted style={{ marginTop: 8, fontSize: 13 }}>
              Goal {formatWeight(settings.goalKg, unit)} · {formatDelta(Math.max(0, last.kg - settings.goalKg), unit).replace('+', '')} to go
            </Muted>
          ) : (
            <Pressable onPress={() => router.push('/settings')}><Text style={{ color: colors.primary, marginTop: 8, fontWeight: '600' }}>Set a goal weight</Text></Pressable>
          )}
        </Card>
      )}

      {steps.length > 0 && <H2>Dose timeline</H2>}
      {steps.map(({ med, out }) => (
        <Card key={med.id}>
          <Text style={{ fontWeight: '700', color: colors.ink, marginBottom: 10 }}>{med.name}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {out.map((s, i) => (
              <View key={i} style={{ backgroundColor: i === out.length - 1 ? categoryColors[med.category] : colors.bg, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 12 }}>
                <Text style={{ fontWeight: '800', color: i === out.length - 1 ? '#fff' : colors.ink }}>{formatDose(s.dose)} {med.unit}</Text>
                <Text style={{ fontSize: 12, color: i === out.length - 1 ? '#fff' : colors.inkSoft }}>from {niceDate(new Date(s.from)).slice(4)}</Text>
              </View>
            ))}
          </View>
        </Card>
      ))}

      <H2>Milestones</H2>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 4 }}>
        {milestones(data).map((m) => (
          <View key={m.key} style={{ width: '48%', flexGrow: 1, backgroundColor: m.done ? colors.primary : colors.card, borderRadius: 16,
            borderWidth: 1, borderColor: m.done ? colors.primary : colors.line, padding: 14, opacity: m.done ? 1 : 0.65 }}>
            <Text style={{ fontWeight: '800', color: m.done ? '#fff' : colors.ink }}>{m.done ? '✓ ' : ''}{m.title}</Text>
            <Text style={{ fontSize: 12, marginTop: 3, color: m.done ? '#DCEFEA' : colors.inkSoft }}>{m.body}</Text>
          </View>
        ))}
      </View>

      {effects.size > 0 && (
        <>
          <H2>How you've felt</H2>
          <Card>
            {[...effects.entries()].sort((a, b) => b[1] - a[1]).map(([e, n]) => (
              <View key={e} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
                <Text style={{ color: colors.ink }}>{e}</Text>
                <Text style={{ color: colors.inkSoft, fontWeight: '700' }}>{n}×</Text>
              </View>
            ))}
          </Card>
        </>
      )}

      {weights.length > 0 && (
        <>
          <H2>Weigh-ins</H2>
          <Card style={{ paddingVertical: 4 }}>
            {[...weights].reverse().map((w, i) => (
              <View key={w.id} style={{ flexDirection: 'row', paddingVertical: 11, borderTopWidth: i ? 1 : 0, borderTopColor: colors.line }}>
                <Text style={{ flex: 1, color: colors.ink }}>{niceDate(parseDay(w.date))}</Text>
                <Text style={{ fontWeight: '700', color: colors.ink, marginRight: 14 }}>{formatWeight(w.kg, unit)}</Text>
                <Pressable hitSlop={8} onPress={() => deleteWeight(w.id)}><Text style={{ color: colors.inkFaint }}>Remove</Text></Pressable>
              </View>
            ))}
          </Card>
        </>
      )}
    </Screen>
  );
}

function Big({ label, value, color = colors.ink }: { label: string; value: string; color?: string }) {
  return (
    <View>
      <Text style={{ fontSize: 12, color: colors.inkFaint, fontWeight: '700', textTransform: 'uppercase' }}>{label}</Text>
      <Text style={{ fontSize: 21, fontWeight: '800', color, marginTop: 2 }}>{value}</Text>
    </View>
  );
}
