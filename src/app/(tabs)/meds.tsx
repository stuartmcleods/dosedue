import { router } from 'expo-router';
import { Linking, Pressable, Text, View } from 'react-native';
import { allDosesLink } from '@/lib/alldoses';
import { Icon } from '@/components/Icon';
import { Button, Card, Dot, Empty, H1, Muted, Screen } from '@/components/ui';
import { CATEGORY_LABELS } from '@/lib/presets';
import { formatDose, scheduleLabel } from '@/lib/schedule';
import { goAddMed } from '@/lib/gate';
import { usePro } from '@/lib/purchases';
import { useStore } from '@/lib/store';
import { categoryColors, colors } from '@/lib/theme';

export default function Meds() {
  const { data } = useStore();
  const meds = data.meds.filter((m) => !m.archived);
  const { isPro } = usePro();
  return (
    <Screen safeTop>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <H1>Your meds</H1>
        <Button small title="+ Add" onPress={() => goAddMed(isPro, meds.length)} />
      </View>
      {meds.length === 0 && (
        <Empty title="No medications yet" body="Add what you take and DoseDue will handle the reminders."
          action={<Button title="Add medication" onPress={() => router.push('/med/edit')} />} />
      )}
      {meds.map((m) => (
        <Pressable key={m.id} onPress={() => router.push({ pathname: '/med/[id]', params: { id: m.id } })}>
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Dot color={categoryColors[m.category]} size={12} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 17, fontWeight: '700', color: colors.ink }}>{m.name}</Text>
                <Text style={{ color: colors.inkSoft, marginTop: 2 }}>
                  {formatDose(m.dose)} {m.unit} · {scheduleLabel(m.schedule)} · {m.time}
                </Text>
                <Text style={{ color: colors.inkFaint, marginTop: 2, fontSize: 13 }}>
                  {CATEGORY_LABELS[m.category]}{m.compound ? ` · ${m.compound}` : ''}
                  {typeof m.dosesLeft === 'number' ? ` · ${m.dosesLeft} left` : ''}
                </Text>
              </View>
              <Icon name="chevron" color={colors.inkFaint} size={20} />
            </View>
          </Card>
        </Pressable>
      ))}
      {meds.length > 0 && (
        <Pressable onPress={() => Linking.openURL(allDosesLink())}>
        <Card style={{ backgroundColor: colors.primarySoft, borderColor: colors.primarySoft, marginTop: 8 }}>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <Icon name="box" color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: colors.primary }}>Compare UK pharmacy prices</Text>
              <Muted style={{ fontSize: 13 }}>Registered UK pharmacies and clinics only, on AllDoses.</Muted>
            </View>
            <Icon name="chevron" color={colors.primary} size={20} />
          </View>
        </Card>
        </Pressable>
      )}
    </Screen>
  );
}
