import { useAuth } from '@/lib/auth-context';
import { useTaskStore } from '@/lib/task-store';
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  LogOut,
  Moon,
  Sun,
  User,
} from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import { Alert, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ConfirmModal } from '../../components/DeleteConfirmModal';
import { useState } from 'react';

export default function ProfileScreen() {
  const { colorScheme, toggleColorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { user, signOut } = useAuth();
  const { tasks, categories } = useTaskStore();
  const [signOutModalVisible, setSignOutModalVisible] = useState(false);

  const handleSignOut = () => {
    setSignOutModalVisible(true);
  };

  const confirmSignOut = async () => {
    try {
      await signOut();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to sign out');
    }
  };

  const iconColor = isDark ? '#a1a1aa' : '#71717a';

  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const pendingTasks = tasks.filter((t) => t.status === 'pending').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length;

  const stats = [
    { label: 'Total Tasks', value: tasks.length, icon: Clock, color: '#3b82f6' },
    { label: 'Completed', value: completedTasks, icon: CheckCircle2, color: '#22c55e' },
    { label: 'In Progress', value: inProgressTasks, icon: Clock, color: '#f97316' },
    { label: 'Categories', value: categories.length, icon: User, color: '#8b5cf6' },
  ];

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <View className="px-4 pb-4 pt-6">
          <Text className="text-2xl font-bold text-foreground">Profile</Text>
        </View>

        <View className="px-4">
          <View className="items-center rounded-2xl border border-border bg-card p-6">
            <View className="h-20 w-20 items-center justify-center rounded-full bg-primary">
              <User size={40} color={isDark ? '#000' : '#fff'} />
            </View>
            <Text className="mt-4 text-xl font-bold text-foreground">
              {user?.email?.split('@')[0] || 'User'}
            </Text>
            <Text className="mt-1 text-sm text-muted-foreground">{user?.email}</Text>
          </View>
        </View>

        <View className="mt-6 px-4">
          <Text className="mb-3 text-sm font-semibold text-muted-foreground">STATISTICS</Text>
          <View className="flex-row flex-wrap gap-3">
            {stats.map((stat, index) => (
              <View
                key={stat.label}
                className="flex-1 rounded-2xl border border-border bg-card p-4"
                style={{ minWidth: '45%' }}>
                <View
                  className="h-10 w-10 items-center justify-center rounded-xl"
                  style={{ backgroundColor: stat.color + '20' }}>
                  <stat.icon size={20} color={stat.color} />
                </View>
                <Text className="mt-3 text-2xl font-bold text-foreground">{stat.value}</Text>
                <Text className="text-sm text-muted-foreground">{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View className="mt-6 px-4">
          <Text className="mb-3 text-sm font-semibold text-muted-foreground">PREFERENCES</Text>
          <View className="rounded-2xl border border-border bg-card">
            <Pressable
              onPress={toggleColorScheme}
              className="flex-row items-center justify-between border-b border-border p-4">
              <View className="flex-row items-center gap-3">
                {isDark ? (
                  <Moon size={22} color={iconColor} />
                ) : (
                  <Sun size={22} color={iconColor} />
                )}
                <Text className="text-base text-foreground">Dark Mode</Text>
              </View>
              <Switch
                value={isDark}
                onValueChange={toggleColorScheme}
                trackColor={{ false: '#d1d5db', true: '#6366f1' }}
                thumbColor={isDark ? '#fff' : '#f4f4f5'}
              />
            </Pressable>
          </View>
        </View>

        <View className="mt-6 px-4">
          <Text className="mb-3 text-sm font-semibold text-muted-foreground">ACCOUNT</Text>
          <View className="rounded-2xl border border-border bg-card">
            <Pressable
              onPress={handleSignOut}
              className="flex-row items-center justify-between p-4">
              <View className="flex-row items-center gap-3">
                <LogOut size={22} color="#ef4444" />
                <Text className="text-base text-destructive">Sign Out</Text>
              </View>
              <ChevronRight size={20} color={iconColor} />
            </Pressable>
          </View>
        </View>

        <View className="items-center py-8">
          <Text className="text-sm text-muted-foreground">TaskFlow v1.0.0</Text>
          <Text className="mt-1 text-xs text-muted-foreground">Built with React Native & Expo</Text>
        </View>
      </ScrollView>

      <ConfirmModal
        visible={signOutModalVisible}
        onClose={() => setSignOutModalVisible(false)}
        onConfirm={confirmSignOut}
        title="Sign Out"
        message="Are you sure you want to sign out of your account?"
        confirmText="Sign Out"
        type="destructive"
        icon={LogOut}
      />
    </SafeAreaView>
  );
}
