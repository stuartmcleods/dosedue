import { router } from 'expo-router';
import { Linking, Pressable, Text, View } from 'react-native';
import { allDosesLink } from '@/lib/alldoses';
import { niceDate, niceTime, relativeDay } from '@/lib/dates';
import { CATEGORY_LABELS } from '@/lib/presets';
import { DueInfo, formatDose } from '@/lib/schedule';
import { useStore } from '@/lib/store';
import { medStreak } from '@/lib/streaks';
import { categoryColors, colors } from '@/lib/theme';
import { Button, Card, Dot, Pill } from './ui';

export function statusPill(info: DueInfo) {
  switch (info.status) {
    case 'overdue':
      return <Pill text={`Overdue ${-info.daysUntil}d`} color={colors.red} bg={colors.redSoft} />;
    case 'due':
      return <Pill text="Due today" color={colors.amber} bg={colors.amberSoft} />;
    case 'done':
      return <Pill text="Done today" color={colors.green} bg={colors.primarySoft} />;
    default:
      return <Pill text={relativeDay(info.dueAt)} color={colors.inkSoft} bg={colors.bg} />;
  }
}

export function DueCard({ info }: { info: DueInfo }) {
  const { med } = info;
  const { data } = useStore();
  const streak = medStreak(med, data);
  const urgent = info.status === 'due' || info.status === 'overdue';
  const lowStock = typeof med.dosesLeft === 'number' && med.dosesLeft <= 2;
  const when =
    info.status === 'done'
      ? `Next: ${niceDate(info.dueAt)}`
      : info.status === 'overdue'
        ? `Was due ${niceDate(info.dueAt)}`
        : info.status === 'due'
          ? `Today at ${niceTime(info.dueAt)}`
          : `${niceDate(info.dueAt)} at ${niceTime(info.dueAt)}`;
  return (
    <Card>
      <Pressable onPress={() => router.push({ pathname: '/med/[id]', params: { id: med.id } })}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Dot color={categoryColors[med.category]} size={12} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 17, fontWeight: '700', color: colors.ink }}>{med.name}</Text>
            <Text style={{ fontSize: 14, color: colors.inkSoft, marginTop: 2 }}>
              {formatDose(med.dose)} {med.unit} · {CATEGORY_LABELS[med.category]} · {when}
            </Text>
          </View>
          {statusPill(info)}
        </View>
      </Pressable>
      {streak >= 2 && (
        <Text style={{ marginTop: 10, color: colors.primary, fontWeight: '700', fontSize: 13 }}>
          {streak} {med.form === 'injection' ? 'jabs' : 'doses'} on time in a row
        </Text>
      )}
      {lowStock && (
        <View style={{ marginTop: 12, backgroundColor: colors.amberSoft, borderRadius: 10, padding: 10 }}>
          <Text style={{ color: colors.amber, fontWeight: '700', fontSize: 13 }}>
            {med.dosesLeft === 0 ? 'Out of stock' : `${med.dosesLeft} dose${med.dosesLeft === 1 ? '' : 's'} left`} · time to reorder
          </Text>
          <Pressable onPress={() => Linking.openURL(allDosesLink(med))} hitSlop={8}>
            <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 13, marginTop: 6 }}>Compare UK prices on AllDoses ›</Text>
          </Pressable>
        </View>
      )}
      {info.status !== 'done' && (
        <View style={{ marginTop: 12 }}>
          <Button
            title={urgent ? `Log ${med.form === 'injection' ? 'jab' : 'dose'}` : 'Log early'}
            variant={urgent ? 'primary' : 'secondary'}
            small={!urgent}
            onPress={() => router.push({ pathname: '/log', params: { medId: med.id } })}
          />
        </View>
      )}
    </Card>
  );
}
