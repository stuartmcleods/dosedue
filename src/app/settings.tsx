import { useState } from 'react';
import { Platform, Share, Text, View } from 'react-native';
import { Button, Card, Chip, ChipRow, Field, H2, Label, Muted, Screen } from '@/components/ui';
import { openPaywall } from '@/lib/gate';
import { PREVIEW_MODE, resetPreviewPro, usePro } from '@/lib/purchases';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';
import { toKg } from '@/lib/weight';

function toCsv(rows: (string | number | undefined)[][]): string {
  return rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
}

export default function Settings() {
  const { data, updateSettings, loadDemo, resetAll } = useStore();
  const unit = data.settings.weightUnit;
  const { isPro, restore } = usePro();
  const [goal, setGoal] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [protein, setProtein] = useState(String(data.settings.proteinTargetG ?? 100));
  const [water, setWater] = useState(String(data.settings.waterTargetMl ?? 2000));

  const exportCsv = async () => {
    if (!isPro) return openPaywall('export');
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
      <Card style={isPro ? undefined : { backgroundColor: colors.primarySoft, borderColor: colors.primarySoft }}>
        <Text style={{ fontWeight: '800', color: colors.primary, fontSize: 17 }}>{isPro ? 'DoseDue Pro is active' : 'Free plan'}</Text>
        <Muted style={{ marginTop: 4 }}>{isPro ? 'Thanks for supporting DoseDue.' : 'Unlimited meds, level charts and export with Pro.'}</Muted>
        {!isPro && <View style={{ marginTop: 12 }}><Button title="See Pro" onPress={() => openPaywall()} /></View>}
        <View style={{ marginTop: 8 }}>
          <Button small variant="ghost" title="Restore purchases" onPress={() => restore()} />
        </View>
        {PREVIEW_MODE && isPro && (
          <Button small variant="ghost" title="Preview: turn Pro off" onPress={async () => { await resetPreviewPro(); await restore(); }} />
        )}
      </Card>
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

      <H2>Daily targets</H2>
      <Muted style={{ marginBottom: 10 }}>Set these to what your prescriber or dietitian recommends.</Muted>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Field label="Protein (g)" keyboardType="number-pad" value={protein} onChangeText={setProtein} /></View>
        <View style={{ flex: 1 }}><Field label="Water (ml)" keyboardType="number-pad" value={water} onChangeText={setWater} /></View>
      </View>
      <Button small variant="secondary" title="Save targets" disabled={!(parseInt(protein, 10) > 0 && parseInt(water, 10) > 0)}
        onPress={() => updateSettings({ proteinTargetG: parseInt(protein, 10), waterTargetMl: parseInt(water, 10) })} />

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
