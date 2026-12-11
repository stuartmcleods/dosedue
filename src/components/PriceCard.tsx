import { Linking, Pressable, Text, View } from 'react-native';
import { allDosesLink, useCheapestPrice } from '@/lib/alldoses';
import { colors } from '@/lib/theme';
import { Medication } from '@/lib/types';
import { Icon } from './Icon';
import { Card, Muted } from './ui';

export function PriceCard({ med }: { med: Medication }) {
  const cheapest = useCheapestPrice(med);
  return (
    <Pressable onPress={() => Linking.openURL(allDosesLink(med))}>
      <Card style={{ backgroundColor: colors.primarySoft, borderColor: colors.primarySoft }}>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <Icon name="box" color={colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '700', color: colors.primary }}>
              {cheapest ? `From £${cheapest.price.toFixed(2)} at ${cheapest.provider}` : 'Compare UK pharmacy prices'}
            </Text>
            <Muted style={{ fontSize: 13 }}>
              {cheapest
                ? `${cheapest.count} registered UK pharmacies compared on AllDoses`
                : 'Registered UK pharmacies and clinics only, on AllDoses'}
            </Muted>
          </View>
          <Icon name="chevron" color={colors.primary} size={20} />
        </View>
      </Card>
    </Pressable>
  );
}
