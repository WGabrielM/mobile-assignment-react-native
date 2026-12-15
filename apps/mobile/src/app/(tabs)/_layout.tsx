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
        color={focused ? palette.primary[300] : palette.neutral[400]}
      />
    );
  };

// Each tab draws its own centered heading (`ScreenHeader`), so the navigator header is off.
// Each tab gets an explicit accessibility label: Android would otherwise fold the icon glyph
// into the name it announces (", Tarefas").
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.primary[300],
        tabBarInactiveTintColor: palette.neutral[400],
        tabBarStyle: {
          backgroundColor: palette.neutral[900],
          borderTopColor: palette.neutral[600],
        },
        sceneStyle: { backgroundColor: palette.neutral[800] },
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
