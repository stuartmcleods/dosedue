import { useState } from 'react';
import { Platform, Share, Text, View } from 'react-native';
import { Button, Card, Chip, ChipRow, Field, H2, Label, Muted, Screen } from '@/components/ui';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';
import { toKg } from '@/lib/weight';

function toCsv(rows: (string | number | undefined)[][]): string {
  return rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
}

export default function Settings() {
  const { data, updateSettings, loadDemo, resetAll } = useStore();
  const unit = data.settings.weightUnit;
  const [goal, setGoal] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const exportCsv = async () => {
    const name = (id: string) => data.meds.find((m) => m.id === id)?.name ?? '';
    const csv = toCsv([
      ['type', 'date', 'medication', 'dose', 'unit', 'site', 'side effects', 'notes'],
      ...data.logs.map((l) => ['dose', l.takenAt, name(l.medId), l.dose, l.unit, l.site, (l.sideEffects ?? []).join('; '), l.notes]),
      ...data.weights.map((w) => ['weight', w.date, '', w.kg, 'kg', '', '', '']),
    ]);
    if (Platform.OS === 'web') {
      const blob = new Blob([csv], { type: 'text/csv' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'dosedue-export.csv';
      a.click();
    } else {
      await Share.share({ message: csv, title: 'DoseDue export' });
    }
  };

  return (
    <Screen>
      <Label>Weight units</Label>
      <ChipRow>
        {(['kg', 'st', 'lb'] as const).map((u) => (
          <Chip key={u} label={u === 'st' ? 'Stone' : u} active={unit === u} onPress={() => updateSettings({ weightUnit: u })} />
        ))}
      </ChipRow>
      <Field label={`Goal weight (${unit === 'st' ? 'stone' : unit})`} value={goal} onChangeText={setGoal} keyboardType="decimal-pad"
        placeholder={data.settings.goalKg ? `Current goal set` : 'e.g. 85'} />
      <Button small variant="secondary" title="Save goal" disabled={!(parseFloat(goal) > 0)}
        onPress={() => { updateSettings({ goalKg: Math.round(toKg(parseFloat(goal), unit) * 10) / 10 }); setGoal(''); }} />

      <H2>Your data</H2>
      <Card>
        <Muted>Everything is stored on this device only. Export a CSV to share with your prescriber or keep a backup.</Muted>
        <View style={{ height: 12 }} />
        <Button title="Export CSV" variant="secondary" onPress={exportCsv} />
        <View style={{ height: 8 }} />
        <Button title="Load sample data" variant="ghost" onPress={loadDemo} />
        <View style={{ height: 8 }} />
        {confirmReset ? (
          <Button title="Tap again to delete everything" variant="danger" onPress={() => { resetAll(); setConfirmReset(false); }} />
        ) : (
          <Button title="Delete all data" variant="ghost" onPress={() => setConfirmReset(true)} />
        )}
      </Card>

      <H2>About</H2>
      <Card>
        <Text style={{ fontWeight: '800', color: colors.primary, fontSize: 18 }}>DoseDue</Text>
        <Muted style={{ marginTop: 6 }}>
          A personal log for GLP-1, peptide and TRT doses. Not a medical device and not medical advice. Always follow your
          prescription. Version 0.1 (MVP).
        </Muted>
      </Card>
    </Screen>
  );
}
