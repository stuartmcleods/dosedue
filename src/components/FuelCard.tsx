import { Pressable, Text, View } from 'react-native';
import { dayKey } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';
import { Card } from './ui';

// Protein and water: the two things people on GLP-1s are most often told to
// watch. Targets are the user's own (Settings), not advice.
export function FuelCard() {
  const { data, addFuel } = useStore();
  const today = (data.fuel ?? []).find((f) => f.date === dayKey()) ?? { proteinG: 0, waterMl: 0 };
  const pT = data.settings.proteinTargetG ?? 100;
  const wT = data.settings.waterTargetMl ?? 2000;
  return (
    <Card>
      <Meter label="Protein" value={`${today.proteinG} / ${pT} g`} pct={today.proteinG / pT} color={colors.primary} />
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, marginBottom: 16 }}>
        <Quick label="+10 g" onPress={() => addFuel(10, 0)} />
        <Quick label="+25 g" onPress={() => addFuel(25, 0)} />
        <Quick label="Undo 10" muted onPress={() => addFuel(-10, 0)} />
      </View>
      <Meter label="Water" value={`${(today.waterMl / 1000).toFixed(2).replace(/0$/, '')} / ${wT / 1000} L`} pct={today.waterMl / wT} color="#3D8BC7" />
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
        <Quick label="+ Glass 250 ml" onPress={() => addFuel(0, 250)} />
        <Quick label="+ Bottle 500 ml" onPress={() => addFuel(0, 500)} />
        <Quick label="Undo" muted onPress={() => addFuel(0, -250)} />
      </View>
    </Card>
  );
}

function Meter({ label, value, pct, color }: { label: string; value: string; pct: number; color: string }) {
  const done = pct >= 1;
  return (
    <View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
        <Text style={{ fontWeight: '700', color: colors.ink }}>{label}</Text>
        <Text style={{ fontWeight: '700', color: done ? colors.green : colors.inkSoft }}>{done ? `${value} ✓` : value}</Text>
      </View>
      <View style={{ height: 10, borderRadius: 5, backgroundColor: colors.bg, overflow: 'hidden' }}>
        <View style={{ width: `${Math.min(100, Math.round(pct * 100))}%`, height: 10, borderRadius: 5, backgroundColor: color }} />
      </View>
    </View>
  );
}

function Quick({ label, onPress, muted }: { label: string; onPress: () => void; muted?: boolean }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({
      paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, opacity: pressed ? 0.7 : 1,
      backgroundColor: muted ? 'transparent' : colors.primarySoft,
    })}>
      <Text style={{ fontWeight: '700', fontSize: 13, color: muted ? colors.inkFaint : colors.primary }}>{label}</Text>
    </Pressable>
  );
}
