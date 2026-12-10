import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { LogRow } from '@/components/LogRow';
import { Card, Empty, H1, H2, Muted, Screen } from '@/components/ui';
import { addDays, dayKey, niceDate } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { categoryColors, colors } from '@/lib/theme';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function History() {
  const { data } = useStore();
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const byDay = useMemo(() => {
    const map = new Map<string, typeof data.logs>();
    for (const l of [...data.logs].sort((a, b) => b.takenAt.localeCompare(a.takenAt))) {
      const k = dayKey(new Date(l.takenAt));
      map.set(k, [...(map.get(k) ?? []), l]);
    }
    return map;
  }, [data.logs]);

  // Calendar grid, weeks starting Monday (UK)
  const first = month;
  const offset = (first.getDay() + 6) % 7;
  const gridStart = addDays(first, -offset);
  const cells = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  const medColor = (id: string) => categoryColors[data.meds.find((m) => m.id === id)?.category ?? 'other'];
  const today = dayKey();

  const days = selectedDay ? [selectedDay].filter((d) => byDay.has(d)) : [...byDay.keys()].slice(0, 30);

  return (
    <Screen safeTop>
      <H1>History</H1>
      <Card style={{ marginTop: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <Pressable hitSlop={10} onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>
            <Text style={{ fontSize: 20, color: colors.primary, paddingHorizontal: 8 }}>‹</Text>
          </Pressable>
          <Text style={{ fontWeight: '700', fontSize: 16, color: colors.ink }}>{MONTHS[month.getMonth()]} {month.getFullYear()}</Text>
          <Pressable hitSlop={10} onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>
            <Text style={{ fontSize: 20, color: colors.primary, paddingHorizontal: 8 }}>›</Text>
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row' }}>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
            <Text key={i} style={{ flex: 1, textAlign: 'center', fontSize: 12, color: colors.inkFaint, fontWeight: '700' }}>{d}</Text>
          ))}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {cells.map((c) => {
            const k = dayKey(c);
            const logs = byDay.get(k) ?? [];
            const inMonth = c.getMonth() === month.getMonth();
            const sel = k === selectedDay;
            return (
              <Pressable key={k} onPress={() => setSelectedDay(sel ? null : k)}
                style={{ width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 6 }}>
                <View style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center',
                  backgroundColor: sel ? colors.primary : k === today ? colors.primarySoft : 'transparent' }}>
                  <Text style={{ color: sel ? '#fff' : inMonth ? colors.ink : colors.inkFaint, fontWeight: k === today ? '800' : '500' }}>
                    {c.getDate()}
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 2, height: 6, marginTop: 2 }}>
                  {logs.slice(0, 3).map((l) => (
                    <View key={l.id} style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: medColor(l.medId) }} />
                  ))}
                </View>
              </Pressable>
            );
          })}
        </View>
      </Card>

      {days.length === 0 ? (
        <Empty title={selectedDay ? 'Nothing logged that day' : 'No doses logged yet'} body="Logged doses show up here with the site and how you felt." />
      ) : (
        days.map((d) => (
          <View key={d}>
            <H2>{niceDate(new Date(byDay.get(d)![0].takenAt))}</H2>
            <Card style={{ paddingVertical: 4 }}>
              {byDay.get(d)!.map((l, i) => <LogRow key={l.id} log={l} last={i === byDay.get(d)!.length - 1} />)}
            </Card>
          </View>
        ))
      )}
      {!selectedDay && byDay.size > 30 && <Muted>Showing the last 30 days with doses.</Muted>}
    </Screen>
  );
}
