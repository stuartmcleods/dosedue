import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Chip, ChipRow, Field, Label, Screen } from '@/components/ui';
import { dayKey } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { toKg } from '@/lib/weight';

export default function LogWeight() {
  const { data, addWeight, updateSettings } = useStore();
  const unit = data.settings.weightUnit;
  const [value, setValue] = useState('');
  const [lb, setLb] = useState('');
  const [date, setDate] = useState(dayKey());
  const v = parseFloat(value.replace(',', '.'));
  const kg = toKg(v, unit, parseFloat(lb) || 0);
  const valid = v > 0 && kg > 20 && kg < 400 && /^\d{4}-\d{2}-\d{2}$/.test(date);

  return (
    <Screen>
      <Label>Units</Label>
      <ChipRow>
        {(['kg', 'st', 'lb'] as const).map((u) => (
          <Chip key={u} label={u === 'st' ? 'st + lb' : u} active={unit === u} onPress={() => updateSettings({ weightUnit: u })} />
        ))}
      </ChipRow>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Field label={unit === 'st' ? 'Stone' : unit} value={value} onChangeText={setValue} keyboardType="decimal-pad" autoFocus />
        </View>
        {unit === 'st' && (
          <View style={{ flex: 1 }}><Field label="Pounds" value={lb} onChangeText={setLb} keyboardType="decimal-pad" /></View>
        )}
      </View>
      <Field label="Date" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
      <Button title="Save weight" disabled={!valid} onPress={() => { addWeight({ date, kg: Math.round(kg * 10) / 10 }); router.back(); }} />
    </Screen>
  );
}
