import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Switch, Text, View } from 'react-native';
import { BodyMap } from '@/components/BodyMap';
import { Button, Card, Chip, ChipRow, Empty, Field, Label, Muted, Screen } from '@/components/ui';
import { dayKey, niceTime, pad } from '@/lib/dates';
import { SIDE_EFFECTS } from '@/lib/presets';
import { formatDose, suggestSite } from '@/lib/schedule';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';
import { Site } from '@/lib/types';

export default function LogDoseScreen() {
  const { ready } = useStore();
  return ready ? <LogDose /> : null;
}

function LogDose() {
  const { medId } = useLocalSearchParams<{ medId?: string }>();
  const { data, logDose, saveMed } = useStore();
  const meds = data.meds.filter((m) => !m.archived);
  const [selected, setSelected] = useState(medId ?? meds[0]?.id);
  const med = meds.find((m) => m.id === selected);

  const now = new Date();
  const [dose, setDose] = useState(med ? formatDose(med.dose) : '');
  const [date, setDate] = useState(dayKey(now));
  const [time, setTime] = useState(niceTime(now));
  const [site, setSite] = useState<Site | undefined>(med?.form === 'injection' ? suggestSite(med.id, data.logs) : undefined);
  const [effects, setEffects] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [makeDefault, setMakeDefault] = useState(true);

  if (!med) {
    return <Screen><Empty title="Nothing to log yet" body="Add a medication first." action={<Button title="Add medication" onPress={() => router.replace('/med/edit')} />} /></Screen>;
  }

  const switchMed = (id: string) => {
    const m = meds.find((x) => x.id === id)!;
    setSelected(id);
    setDose(formatDose(m.dose));
    setSite(m.form === 'injection' ? suggestSite(m.id, data.logs) : undefined);
  };

  const doseNum = parseFloat(dose.replace(',', '.'));
  const changed = doseNum > 0 && doseNum !== med.dose;
  const ml = med.concentrationMgPerMl && med.unit === 'mg' && doseNum > 0 ? doseNum / med.concentrationMgPerMl : undefined;
  const [h, m] = time.split(':').map(Number);
  const [y, mo, d] = date.split('-').map(Number);
  const takenAt = new Date(y, (mo || 1) - 1, d || 1, h || 0, m || 0);
  const valid = doseNum > 0 && !isNaN(takenAt.getTime());

  const save = () => {
    logDose({ medId: med.id, takenAt: takenAt.toISOString(), dose: doseNum, unit: med.unit, site,
      sideEffects: effects.length ? effects : undefined, notes: notes.trim() || undefined });
    if (changed && makeDefault) saveMed({ ...med, dose: doseNum });
    router.back();
  };

  return (
    <Screen>
      {meds.length > 1 && (
        <ChipRow>
          {meds.map((x) => <Chip key={x.id} label={x.name} active={x.id === med.id} onPress={() => switchMed(x.id)} />)}
        </ChipRow>
      )}
      <Field label={`Dose (${med.unit})`} value={dose} onChangeText={setDose} keyboardType="decimal-pad" />
      {ml !== undefined && (
        <Card style={{ backgroundColor: colors.primarySoft, borderColor: colors.primarySoft }}>
          <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 15 }}>
            = {ml.toFixed(2)} ml · {Math.round(ml * 100)} units on a U-100 syringe
          </Text>
          <Muted style={{ fontSize: 12 }}>Based on {formatDose(med.concentrationMgPerMl!)} mg/ml. Check against your prescription.</Muted>
        </Card>
      )}
      {changed && (
        <Card style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ flex: 1, color: colors.ink }}>Make {formatDose(doseNum)} {med.unit} my regular dose</Text>
          <Switch value={makeDefault} onValueChange={setMakeDefault} trackColor={{ true: colors.primary, false: colors.line }} />
        </Card>
      )}

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Field label="Date" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" /></View>
        <View style={{ flex: 1 }}><Field label="Time" value={time} onChangeText={setTime} placeholder={`${pad(9)}:00`} /></View>
      </View>

      {med.form === 'injection' && (
        <>
          <Label>Injection site</Label>
          <Muted style={{ marginBottom: 8, fontSize: 13 }}>Suggested: {suggestSite(med.id, data.logs)} (least recently used)</Muted>
          <BodyMap selected={site} onSelect={setSite} />
        </>
      )}

      <Label>How are you feeling? (optional)</Label>
      <ChipRow>
        {SIDE_EFFECTS.map((e) => (
          <Chip key={e} label={e} active={effects.includes(e)}
            onPress={() => setEffects(effects.includes(e) ? effects.filter((x) => x !== e) : [...effects, e])} />
        ))}
      </ChipRow>
      <Field label="Notes" value={notes} onChangeText={setNotes} placeholder="Optional" multiline />
      <Button title="Save dose" onPress={save} disabled={!valid} />
    </Screen>
  );
}
