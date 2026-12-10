import { Text, View } from 'react-native';
import { addDays, niceDate } from '@/lib/dates';
import { estimatedLevel, formatDose } from '@/lib/schedule';
import { categoryColors, colors } from '@/lib/theme';
import { DoseLog, Medication } from '@/lib/types';
import { LineChart } from './LineChart';
import { Card, Muted } from './ui';

// Estimated amount in the body over the last 4 weeks and next week.
export function LevelCard({ med, logs }: { med: Medication; logs: DoseLog[] }) {
  const now = new Date();
  const from = addDays(now, -28);
  const to = addDays(now, 7);
  const pts = [];
  for (let t = from.getTime(); t <= to.getTime(); t += 6 * 3600000) {
    pts.push({ x: t, y: estimatedLevel(med, logs, new Date(t)) });
  }
  const current = estimatedLevel(med, logs, now);
  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 6 }}>
        <Text style={{ fontSize: 15, fontWeight: '700', color: colors.ink }}>{med.name}</Text>
        <Text style={{ fontSize: 22, fontWeight: '800', color: categoryColors[med.category] }}>
          ~{formatDose(Math.round(current * 10) / 10)} {med.unit}
        </Text>
      </View>
      <LineChart points={pts} dots={false} minY={0} markerX={now.getTime()} color={categoryColors[med.category]}
        formatY={(v) => v.toFixed(1)} labels={[niceDate(from), niceDate(to)]} />
      <Muted style={{ fontSize: 12, marginTop: 8 }}>
        Illustration based on a {Math.round((med.halfLifeHours ?? 0) / 24 * 10) / 10}-day half-life. Not a blood test or medical advice.
      </Muted>
    </Card>
  );
}
