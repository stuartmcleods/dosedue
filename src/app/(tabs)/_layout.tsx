import { Tabs } from 'expo-router/js-tabs';
import { Icon, IconName } from '@/components/Icon';
import { colors } from '@/lib/theme';

const tab = (title: string, icon: IconName) => ({
  title,
  tabBarIcon: ({ color }: { color: unknown }) => <Icon name={icon} color={String(color)} size={24} />,
});

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.inkFaint,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.line },
        tabBarLabelStyle: { fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="index" options={tab('Today', 'today')} />
      <Tabs.Screen name="history" options={tab('History', 'history')} />
      <Tabs.Screen name="progress" options={tab('Progress', 'progress')} />
      <Tabs.Screen name="meds" options={tab('Meds', 'meds')} />
    </Tabs>
  );
}
