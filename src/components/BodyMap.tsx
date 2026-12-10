import { Pressable, Text, View } from 'react-native';
import { SITES } from '@/lib/schedule';
import { colors } from '@/lib/theme';
import { Site } from '@/lib/types';

// Simple grid of injection sites (left/right pairs). A drawn body outline
// is a nice v2 upgrade.
export function BodyMap({ selected, onSelect }: { selected?: Site; onSelect: (s: Site) => void }) {
  const rows = [SITES.slice(0, 2), SITES.slice(2, 4), SITES.slice(4, 6), SITES.slice(6, 8)];
  return (
    <View style={{ gap: 8, marginBottom: 14 }}>
      {rows.map((row) => (
        <View key={row[0]} style={{ flexDirection: 'row', gap: 8 }}>
          {row.map((s) => {
            const active = s === selected;
            return (
              <Pressable key={s} onPress={() => onSelect(s)}
                style={{ flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center', borderWidth: 1,
                  borderColor: active ? colors.primary : colors.line, backgroundColor: active ? colors.primary : colors.card }}>
                <Text style={{ fontWeight: '700', color: active ? '#fff' : colors.ink }}>{s}</Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
