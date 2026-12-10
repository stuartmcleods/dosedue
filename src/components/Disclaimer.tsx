import { Modal, Text, View } from 'react-native';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';
import { Button, Muted } from './ui';

// Shown once on first launch. Keeps DoseDue positioned as a personal log,
// not a medical device (no dosing advice). Review wording with a UK adviser.
export function Disclaimer() {
  const { ready, data, updateSettings, loadDemo } = useStore();
  if (!ready || data.settings.disclaimerAccepted) return null;
  return (
    <Modal transparent animationType="fade">
      <View style={{ flex: 1, backgroundColor: 'rgba(19,36,32,0.45)', justifyContent: 'center', padding: 22 }}>
        <View style={{ backgroundColor: colors.card, borderRadius: 24, padding: 24, maxWidth: 480, width: '100%', alignSelf: 'center' }}>
          <Text style={{ fontSize: 30, fontWeight: '800', color: colors.primary, letterSpacing: -0.8 }}>DoseDue</Text>
          <Text style={{ fontSize: 17, fontWeight: '700', color: colors.ink, marginTop: 4, marginBottom: 12 }}>
            Your GLP-1, peptide and TRT log
          </Text>
          <Muted>
            DoseDue helps you remember and record what your prescriber or pharmacist has told you to take. It does not give
            medical advice or tell you what dose to use. Estimated levels are illustrations only. Always follow your
            prescription and talk to a healthcare professional about changes.
          </Muted>
          <Muted style={{ marginTop: 10 }}>Your data stays on this device.</Muted>
          <View style={{ height: 18 }} />
          <Button title="I understand, let's go" onPress={() => updateSettings({ disclaimerAccepted: true })} />
          <View style={{ height: 8 }} />
          <Button title="Explore with sample data" variant="ghost" onPress={loadDemo} />
        </View>
      </View>
    </Modal>
  );
}
