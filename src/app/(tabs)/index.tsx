import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { DueCard } from '@/components/DueCard';
import { FuelCard } from '@/components/FuelCard';
import { Icon } from '@/components/Icon';
import { LevelCard, LockedCard } from '@/components/LevelCard';
import { Button, Card, Empty, H1, H2, Muted, Screen } from '@/components/ui';
import { greeting, niceDate } from '@/lib/dates';
import { dueInfo } from '@/lib/schedule';
import { goAddMed, openPaywall } from '@/lib/gate';
import { usePro } from '@/lib/purchases';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';
import { formatDelta, formatWeight } from '@/lib/weight';

const ORDER = { overdue: 0, due: 1, upcoming: 2, done: 3 };

export default function Today() {
  const { data } = useStore();
  const { isPro } = usePro();
  const meds = data.meds.filter((m) => !m.archived);
  const infos = useMemo(
    () => meds.map((m) => dueInfo(m, data.logs)).sort((a, b) => ORDER[a.status] - ORDER[b.status] || +a.dueAt - +b.dueAt),
    [data],
  );
  const leveled = meds.find((m) => m.halfLifeHours && data.logs.some((l) => l.medId === m.id));
  const w = data.weights;
  const unit = data.settings.weightUnit;

  return (
    <Screen safeTop>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <View>
          <Muted>{niceDate(new Date())}</Muted>
          <H1>{greeting()}</H1>
        </View>
        <Pressable onPress={() => router.push('/settings')} hitSlop={12} style={{ padding: 6 }}>
          <Icon name="settings" color={colors.inkSoft} />
        </Pressable>
      </View>

      <H2 right={meds.length ? <Button small variant="ghost" title="+ Add" onPress={() => goAddMed(isPro, meds.length)} /> : null}>
        Up next
      </H2>
      {infos.length === 0 ? (
        <Empty
          title="Add your first medication"
          body="Mounjaro, Wegovy, a GLP-1 tablet, TRT or a peptide. DoseDue reminds you when it's due and keeps the log."
          action={<Button title="Add medication" onPress={() => router.push('/med/edit')} />}
        />
      ) : (
        infos.map((i) => <DueCard key={i.med.id} info={i} />)
      )}

      {leveled && (
        <>
          <H2>Estimated level</H2>
          {isPro ? <LevelCard med={leveled} logs={data.logs} /> : <LockedCard onPress={() => openPaywall('levels')} />}
        </>
      )}

      <H2>Protein and water</H2>
      <FuelCard />

      <H2 right={<Button small variant="ghost" title="+ Weight" onPress={() => router.push('/weight')} />}>Weight</H2>
      <Card>
        {w.length === 0 ? (
          <Muted>Log your weight to see your progress alongside your doses.</Muted>
        ) : (
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Stat label="Current" value={formatWeight(w[w.length - 1].kg, unit)} />
            {w.length > 1 || !data.settings.goalKg ? (
              <Stat label="Change" value={formatDelta(w[w.length - 1].kg - w[0].kg, unit)} accent />
            ) : (
              <Stat label="Goal" value={formatWeight(data.settings.goalKg, unit)} accent />
            )}
            <Stat label="Since" value={niceDate(new Date(w[0].date)).slice(4)} />
          </View>
        )}
      </Card>
    </Screen>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <View>
      <Text style={{ fontSize: 12, color: colors.inkFaint, fontWeight: '700', textTransform: 'uppercase' }}>{label}</Text>
      <Text style={{ fontSize: 20, fontWeight: '800', color: accent ? colors.primary : colors.ink, marginTop: 2 }}>{value}</Text>
    </View>
  );
}
