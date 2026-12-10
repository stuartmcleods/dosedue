import { Pressable, Text, View } from 'react-native';
import { niceTime } from '@/lib/dates';
import { formatDose } from '@/lib/schedule';
import { useStore } from '@/lib/store';
import { categoryColors, colors } from '@/lib/theme';
import { DoseLog } from '@/lib/types';
import { Dot } from './ui';

export function LogRow({ log, last, showDate }: { log: DoseLog; last?: boolean; showDate?: boolean }) {
  const { data, deleteLog } = useStore();
  const med = data.meds.find((m) => m.id === log.medId);
  const t = new Date(log.takenAt);
  const detail = [log.site, ...(log.sideEffects ?? [])].filter(Boolean).join(' · ');
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, borderBottomWidth: last ? 0 : 1, borderBottomColor: colors.line }}>
      <Dot color={categoryColors[med?.category ?? 'other']} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: '700', color: colors.ink }}>
          {med?.name ?? 'Deleted medication'} · {formatDose(log.dose)} {log.unit}
        </Text>
        <Text style={{ color: colors.inkSoft, fontSize: 13, marginTop: 2 }}>
          {showDate ? `${t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} ` : ''}{niceTime(t)}{detail ? ` · ${detail}` : ''}
        </Text>
        {log.notes ? <Text style={{ color: colors.inkSoft, fontSize: 13, marginTop: 2, fontStyle: 'italic' }}>{log.notes}</Text> : null}
      </View>
      <Pressable hitSlop={10} onPress={() => deleteLog(log.id)}>
        <Text style={{ color: colors.inkFaint, fontSize: 13 }}>Remove</Text>
      </Pressable>
    </View>
  );
}
