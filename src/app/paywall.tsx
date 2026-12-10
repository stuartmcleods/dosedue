import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, Text, View } from 'react-native';
import { Icon } from '@/components/Icon';
import { Button, Muted, Screen } from '@/components/ui';
import { PAYWALL_REASON, PRO_FEATURES, ProFeature } from '@/lib/plans';
import { Plan, PREVIEW_MODE, usePro } from '@/lib/purchases';
import { colors } from '@/lib/theme';

export default function Paywall() {
  const { reason } = useLocalSearchParams<{ reason?: ProFeature }>();
  const { plans, purchase, restore } = usePro();
  const [selected, setSelected] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const plan = plans.find((p) => p.id === selected) ?? plans[0];

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const run = async (fn: () => Promise<boolean>, failMsg: string) => {
    setBusy(true);
    setError(null);
    try {
      if (await fn()) close();
      else setError(failMsg);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Text style={{ fontSize: 30, fontWeight: '800', color: colors.ink, letterSpacing: -0.6 }}>DoseDue Pro</Text>
      <Muted style={{ marginTop: 6, marginBottom: 18, fontSize: 16 }}>
        {reason && PAYWALL_REASON[reason] ? PAYWALL_REASON[reason] : 'Everything you need to stay on track.'}
      </Muted>

      {PRO_FEATURES.map((f) => (
        <View key={f.title} style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
          <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="check" size={18} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '700', color: colors.ink, fontSize: 16 }}>{f.title}</Text>
            <Muted>{f.body}</Muted>
          </View>
        </View>
      ))}

      <View style={{ gap: 10, marginTop: 8, marginBottom: 16 }}>
        {plans.length === 0 && <ActivityIndicator color={colors.primary} />}
        {plans.map((p) => (
          <PlanCard key={p.id} plan={p} active={p.id === plan?.id} onPress={() => setSelected(p.id)} />
        ))}
      </View>

      {error && <Text style={{ color: colors.red, marginBottom: 10, textAlign: 'center' }}>{error}</Text>}
      <Button
        title={busy ? 'Please wait…' : plan?.trialDays ? `Start ${plan.trialDays}-day free trial` : 'Continue'}
        disabled={!plan || busy}
        onPress={() => plan && run(() => purchase(plan), 'Purchase not completed.')}
      />
      <Muted style={{ textAlign: 'center', fontSize: 13, marginTop: 10 }}>
        {plan?.trialDays
          ? `Free for ${plan.trialDays} days, then ${plan.price} a year. Cancel anytime in Settings.`
          : plan
            ? `${plan.price} a ${plan.period === 'annual' ? 'year' : 'month'}. Cancel anytime in Settings.`
            : ''}
      </Muted>

      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 22, marginTop: 18 }}>
        <Pressable onPress={() => run(restore, 'No previous purchase found.')}>
          <Text style={{ color: colors.inkSoft, fontWeight: '600' }}>Restore</Text>
        </Pressable>
        <Pressable onPress={() => Linking.openURL('https://dosedue.com/terms')}>
          <Text style={{ color: colors.inkSoft, fontWeight: '600' }}>Terms</Text>
        </Pressable>
        <Pressable onPress={() => Linking.openURL('https://dosedue.com/privacy')}>
          <Text style={{ color: colors.inkSoft, fontWeight: '600' }}>Privacy</Text>
        </Pressable>
      </View>
      <Pressable onPress={close} style={{ marginTop: 18, alignSelf: 'center' }}>
        <Text style={{ color: colors.inkFaint }}>Not now, continue with the free plan</Text>
      </Pressable>
      {PREVIEW_MODE && (
        <Muted style={{ textAlign: 'center', fontSize: 12, marginTop: 14 }}>
          Preview mode: no real payment is taken. Add a RevenueCat key to go live.
        </Muted>
      )}
    </Screen>
  );
}

function PlanCard({ plan, active, onPress }: { plan: Plan; active: boolean; onPress: () => void }) {
  const annual = plan.period === 'annual';
  return (
    <Pressable
      onPress={onPress}
      style={{
        borderWidth: 2, borderColor: active ? colors.primary : colors.line, backgroundColor: colors.card,
        borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center',
      }}
    >
      <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: active ? colors.primary : colors.line,
        alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
        {active && <View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: colors.primary }} />}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: '800', fontSize: 16, color: colors.ink }}>{annual ? 'Yearly' : 'Monthly'}</Text>
        <Muted style={{ fontSize: 13 }}>
          {annual ? `${plan.price} a year${plan.perMonth ? ` · just ${plan.perMonth}/month` : ''}` : `${plan.price} a month`}
        </Muted>
      </View>
      {annual && plan.trialDays ? (
        <View style={{ backgroundColor: colors.amberSoft, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 }}>
          <Text style={{ color: colors.amber, fontWeight: '800', fontSize: 12 }}>{plan.trialDays} DAYS FREE</Text>
        </View>
      ) : null}
    </Pressable>
  );
}
