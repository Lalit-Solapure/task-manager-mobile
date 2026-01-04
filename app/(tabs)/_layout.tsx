import { Tabs } from 'expo-router';
import { Home, FolderOpen, Settings, Plus } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import { Platform, Pressable, View } from 'react-native';
import { THEME } from '@/lib/theme';

export default function TabsLayout() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = THEME[colorScheme ?? 'light'];

  return (
    <Tabs
        screenOptions={{
          headerShown: false,
            tabBarStyle: {
              backgroundColor: theme.card,
              borderTopColor: theme.border,
              borderTopWidth: 1,
              height: Platform.OS === 'ios' ? 95 : 100,
              paddingTop: 8,
              paddingBottom: Platform.OS === 'ios' ? 32 : 28,
            },
          tabBarLabelPosition: 'below-icon',
          tabBarActiveTintColor: isDark ? '#fff' : '#000',
          tabBarInactiveTintColor: isDark ? '#71717a' : '#a1a1aa',
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '500',
            paddingBottom: 4,
          },
        }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Tasks',
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: '',
          tabBarIcon: ({ focused }) => (
            <View
              className="absolute -top-4 h-14 w-14 items-center justify-center rounded-full bg-primary shadow-lg"
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 8,
              }}>
              <Plus size={28} color={isDark ? '#000' : '#fff'} strokeWidth={2.5} />
            </View>
          ),
          tabBarLabel: () => null,
        }}
      />
      <Tabs.Screen
        name="categories"
        options={{
          title: 'Categories',
          tabBarIcon: ({ color, size }) => <FolderOpen size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <Settings size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
