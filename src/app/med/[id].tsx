import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { statusPill } from '@/components/DueCard';
import { LevelCard, LockedCard } from '@/components/LevelCard';
import { LogRow } from '@/components/LogRow';
import { PriceCard } from '@/components/PriceCard';
import { Button, Card, Empty, H1, H2, Muted, Screen } from '@/components/ui';
import { niceDate, niceTime, parseDay } from '@/lib/dates';
import { CATEGORY_LABELS } from '@/lib/presets';
import { dueInfo, formatDose, logsFor, scheduleLabel } from '@/lib/schedule';
import { openPaywall } from '@/lib/gate';
import { usePro } from '@/lib/purchases';
import { useStore } from '@/lib/store';
import { categoryColors, colors } from '@/lib/theme';

export default function MedDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useStore();
  const { isPro } = usePro();
  const med = data.meds.find((m) => m.id === id);
  if (!med) return <Screen><Empty title="Not found" body="This medication was deleted." /></Screen>;
  const info = dueInfo(med, data.logs);
  const logs = logsFor(med.id, data.logs);

  const rows: [string, string][] = [
    ['Dose', `${formatDose(med.dose)} ${med.unit}`],
    ['Schedule', `${scheduleLabel(med.schedule)} at ${med.time}`],
    ['Next due', `${niceDate(info.dueAt)} ${niceTime(info.dueAt)}`],
    ['Started', niceDate(parseDay(med.startDate))],
    ...(typeof med.dosesLeft === 'number' ? [['Doses left', String(med.dosesLeft)] as [string, string]] : []),
    ...(med.concentrationMgPerMl ? [['Concentration', `${formatDose(med.concentrationMgPerMl)} mg/ml`] as [string, string]] : []),
    ...(med.supplier ? [['Pharmacy / clinic', med.supplier] as [string, string]] : []),
    ['Reminders', med.reminders ? 'On' : 'Off'],
  ];

  return (
    <Screen>
      <Stack.Screen options={{ title: '', headerRight: () => <Button small variant="ghost" title="Edit" onPress={() => router.push({ pathname: '/med/edit', params: { id: med.id } })} /> }} />
      <Text style={{ color: categoryColors[med.category], fontWeight: '700' }}>
        {CATEGORY_LABELS[med.category]}{med.compound ? ` · ${med.compound}` : ''}
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <H1>{med.name}</H1>
        {statusPill(info)}
      </View>
      <Button title={`Log ${med.form === 'injection' ? 'jab' : 'dose'}`} onPress={() => router.push({ pathname: '/log', params: { medId: med.id } })} />
      <View style={{ height: 12 }} />
      <Card style={{ paddingVertical: 4 }}>
        {rows.map(([k, v], i) => (
          <View key={k} style={{ flexDirection: 'row', paddingVertical: 11, borderTopWidth: i ? 1 : 0, borderTopColor: colors.line }}>
            <Text style={{ flex: 1, color: colors.inkSoft }}>{k}</Text>
            <Text style={{ fontWeight: '600', color: colors.ink }}>{v}</Text>
          </View>
        ))}
      </Card>
      <PriceCard med={med} />
      {med.notes ? <Muted style={{ marginBottom: 8 }}>{med.notes}</Muted> : null}
      {med.halfLifeHours && logs.length > 0 && (<><H2>Estimated level</H2>{isPro ? <LevelCard med={med} logs={data.logs} /> : <LockedCard onPress={() => openPaywall('levels')} />}</>)}
      <H2>Log ({logs.length})</H2>
      {logs.length === 0 ? (
        <Muted>No doses logged yet.</Muted>
      ) : (
        <Card style={{ paddingVertical: 4 }}>
          {logs.slice(0, 50).map((l, i) => <LogRow key={l.id} log={l} showDate last={i === Math.min(logs.length, 50) - 1} />)}
        </Card>
      )}
    </Screen>
  );
}
