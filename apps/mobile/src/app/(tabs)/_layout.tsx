import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';

import type { IconName } from '@/domain/task-status';
import { palette } from '@/theme/palette';

const tabIcon = (icon: IconName, focusedIcon: IconName) =>
  function TabIcon({ focused, size }: { focused: boolean; size: number }) {
    return (
      <Ionicons
        name={focused ? focusedIcon : icon}
        size={size}
        color={focused ? palette.primary[600] : palette.neutral[400]}
      />
    );
  };

// Each tab gets an explicit accessibility label: Android would otherwise fold the icon glyph
// into the name it announces (", Tarefas").
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: palette.primary[600],
        tabBarInactiveTintColor: palette.neutral[400],
        tabBarStyle: { borderTopColor: palette.neutral[200] },
        headerStyle: { backgroundColor: palette.neutral[50] },
        headerTitleStyle: { fontWeight: '700', color: palette.neutral[900] },
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: palette.neutral[50] },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Tarefas',
          tabBarAccessibilityLabel: 'Tarefas',
          tabBarIcon: tabIcon('checkbox-outline', 'checkbox'),
        }}
      />
      <Tabs.Screen
        name="teams"
        options={{
          title: 'Times',
          tabBarAccessibilityLabel: 'Times',
          tabBarIcon: tabIcon('people-outline', 'people'),
        }}
      />
    </Tabs>
  );
}
