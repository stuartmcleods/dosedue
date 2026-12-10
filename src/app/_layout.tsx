import { router, Stack } from 'expo-router';
import { Platform, Pressable, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ProProvider } from '@/lib/purchases';
import { StoreProvider } from '@/lib/store';
import { colors } from '@/lib/theme';
import { Disclaimer } from '@/components/Disclaimer';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <ProProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.bg },
            headerShadowVisible: false,
            headerTintColor: colors.primary,
            headerTitleStyle: { color: colors.ink, fontWeight: '700' },
            contentStyle: { backgroundColor: colors.bg },
            // The web build has no swipe-back, so show an explicit back link
            ...(Platform.OS === 'web' ? { headerLeft: () => <WebBack /> } : {}),
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="med/edit" options={{ presentation: 'modal', title: 'Medication' }} />
          <Stack.Screen name="med/[id]" options={{ title: '' }} />
          <Stack.Screen name="log" options={{ presentation: 'modal', title: 'Log a dose' }} />
          <Stack.Screen name="weight" options={{ presentation: 'modal', title: 'Log weight' }} />
          <Stack.Screen name="settings" options={{ title: 'Settings' }} />
          <Stack.Screen name="paywall" options={{ presentation: 'modal', title: '' }} />
        </Stack>
        <Disclaimer />
        </ProProvider>
      </StoreProvider>
    </SafeAreaProvider>
  );
}

function WebBack() {
  return (
    <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} hitSlop={10} style={{ paddingHorizontal: 12 }}>
      <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 16 }}>‹ Back</Text>
    </Pressable>
  );
}
