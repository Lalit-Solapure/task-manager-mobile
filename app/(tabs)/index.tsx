import { useTaskStore } from '../../lib/task-store';
import { Priority, Task, TaskStatus, CATEGORY_COLORS } from '../../lib/types';
import { useFocusEffect } from '@react-navigation/native';
import {
  AlertCircle,
  ArrowUpDown,
  CheckCircle2,
  Circle,
  Clock,
  Filter,
  Loader2,
  Search,
  Trash2,
  X,
  Calendar,
} from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import React, { useCallback, useState, useEffect, useRef } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
    RefreshControl,
    Text,
    TextInput,
    View,
    Alert,
    Platform,
  } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Swipeable } from 'react-native-gesture-handler';

const PRIORITY_COLORS: Record<Priority, string> = {
  low: '#22c55e',
  medium: '#eab308',
  high: '#f97316',
  urgent: '#ef4444',
};

const STATUS_ICONS = {
  pending: Circle,
  in_progress: Clock,
  completed: CheckCircle2,
};

import { ConfirmModal } from '../../components/DeleteConfirmModal';

export default function TasksScreen() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const {
    isLoading,
    fetchTasks,
    fetchCategories,
    toggleTaskStatus,
    deleteTask,
    getFilteredAndSortedTasks,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    filterStatus,
    setFilterStatus,
    filterPriority,
    setFilterPriority,
    setFilterCategory,
  } = useTaskStore();

  const [showFilters, setShowFilters] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<{ id: string; title: string } | null>(null);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchTasks();
      fetchCategories();
    }, [fetchTasks, fetchCategories])
  );

  const onRefresh = useCallback(async () => {
    if (!isMounted.current) return;
    setRefreshing(true);
    try {
      await fetchTasks();
    } finally {
      if (isMounted.current) {
        setRefreshing(false);
      }
    }
  }, [fetchTasks]);

  const tasks = getFilteredAndSortedTasks();
  const iconColor = isDark ? '#a1a1aa' : '#71717a';

  const handleDeleteTask = (taskId: string, title: string) => {
    setTaskToDelete({ id: taskId, title });
    setDeleteModalVisible(true);
  };

  const confirmDeleteTask = async () => {
    if (!taskToDelete) return;
    try {
      await deleteTask(taskToDelete.id);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to delete task');
    } finally {
      setTaskToDelete(null);
    }
  };

  const renderRightActions = (taskId: string, title: string) => (
    <View className="ml-3 h-full w-20" collapsable={false}>
      <Pressable
        onPress={() => handleDeleteTask(taskId, title)}
        className="h-full w-full items-center justify-center rounded-xl bg-destructive">
        <Trash2 size={24} color="#fff" />
      </Pressable>
    </View>
  );

  const renderTask = ({ item }: { item: Task }) => {
    const StatusIcon = STATUS_ICONS[item.status];
    const isCompleted = item.status === 'completed';
    const isOverdue =
      item.deadline && new Date(item.deadline) < new Date() && !isCompleted;

      return (
        <View className="mb-3" collapsable={false}>
          <Swipeable 
            renderRightActions={() => renderRightActions(item.id, item.title)}
            containerStyle={{ borderRadius: 16 }}
          >
            <View 
              className={`flex-row items-center rounded-2xl border ${
                isCompleted
                  ? 'border-muted bg-muted/50'
                  : isOverdue
                    ? 'border-destructive/50 bg-destructive/10'
                    : 'border-border bg-card'
              }`}>
              <Pressable
                onPress={() => toggleTaskStatus(item.id)}
                onLongPress={() => handleDeleteTask(item.id, item.title)}
                delayLongPress={500}
                className="flex-1 flex-row items-start gap-3 p-4">
                <View className="pt-0.5">
                  <StatusIcon
                    size={22}
                    color={isCompleted ? '#22c55e' : isOverdue ? '#ef4444' : iconColor}
                    fill={isCompleted ? '#22c55e' : 'transparent'}
                  />
                </View>
                <View className="flex-1">
                  <View className="flex-row items-center gap-2">
                    <View
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: PRIORITY_COLORS[item.priority] }}
                    />
                    <Text
                      className={`flex-1 text-base font-semibold ${
                        isCompleted ? 'text-muted-foreground line-through' : 'text-foreground'
                      }`}
                      numberOfLines={1}>
                      {item.title}
                    </Text>
                  </View>
                  {item.description && (
                    <Text
                      className={`mt-1 text-sm ${
                        isCompleted ? 'text-muted-foreground/70' : 'text-muted-foreground'
                      }`}
                      numberOfLines={2}>
                      {item.description}
                    </Text>
                  )}
                  <View className="mt-2 flex-row flex-wrap gap-2">
                    {item.category && (
                      <View
                        className="flex-row items-center rounded-full px-2 py-0.5"
                        style={{ backgroundColor: item.category.color + '20' }}>
                        <Text style={{ color: item.category.color }} className="text-xs font-medium">
                          {item.category.name}
                        </Text>
                      </View>
                    )}
                    {item.due_date && (
                      <View className="flex-row items-center gap-1 rounded-full bg-secondary px-2 py-0.5">
                        <Calendar size={12} color={iconColor} />
                        <Text className="text-xs text-muted-foreground">
                          {new Date(item.due_date).toLocaleDateString()}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              </Pressable>
              
              <View className="pr-4">
                <Pressable
                  onPress={() => handleDeleteTask(item.id, item.title)}
                  hitSlop={12}
                  className="p-2">
                  <Trash2 size={20} color="#ef4444" opacity={0.7} />
                </Pressable>
              </View>
            </View>
          </Swipeable>
        </View>
      );
  };

  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const totalCount = tasks.length;

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-4 pb-4 pt-6">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-2xl font-bold text-foreground">My Tasks</Text>
            <Text className="text-sm text-muted-foreground">
              {completedCount}/{totalCount} completed
            </Text>
          </View>
          <Pressable
            onPress={() => setShowFilters(true)}
            className="h-10 w-10 items-center justify-center rounded-full bg-secondary">
            <Filter size={20} color={isDark ? '#fff' : '#000'} />
          </Pressable>
        </View>

        <View className="mt-4 flex-row items-center rounded-xl border border-input bg-card px-4">
          <Search size={20} color={iconColor} />
          <TextInput
            className="ml-3 flex-1 py-3 text-foreground"
            placeholder="Search tasks..."
            placeholderTextColor={iconColor}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')}>
              <X size={18} color={iconColor} />
            </Pressable>
          )}
        </View>

        <View className="mt-3 flex-row gap-2">
          <Pressable
            onPress={() => {
              const options: TaskStatus[] = ['pending', 'in_progress', 'completed'];
              const currentIndex = filterStatus === 'all' ? -1 : options.indexOf(filterStatus as TaskStatus);
              const nextStatus = currentIndex === options.length - 1 ? 'all' : options[currentIndex + 1];
              setFilterStatus(nextStatus as any);
            }}
            className={`flex-row items-center gap-1 rounded-full px-3 py-1.5 ${
              filterStatus !== 'all' ? 'bg-primary' : 'bg-secondary'
            }`}>
            <Text
              className={`text-xs font-medium ${
                filterStatus !== 'all' ? 'text-primary-foreground' : 'text-foreground'
              }`}>
              {filterStatus === 'all' ? 'All Status' : filterStatus.replace('_', ' ')}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
            }}
            className="flex-row items-center gap-1 rounded-full bg-secondary px-3 py-1.5">
            <ArrowUpDown size={14} color={isDark ? '#fff' : '#000'} />
            <Text className="text-xs font-medium text-foreground">{sortOrder.toUpperCase()}</Text>
          </Pressable>
        </View>
      </View>

      {isLoading && tasks.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <Loader2 size={32} color={isDark ? '#fff' : '#000'} />
        </View>
      ) : tasks.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <View className="items-center">
            <CheckCircle2 size={64} color={iconColor} />
            <Text className="mt-4 text-center text-lg font-semibold text-foreground">
              No tasks found
            </Text>
            <Text className="mt-2 text-center text-muted-foreground">
              {searchQuery
                ? 'Try a different search term'
                : 'Tap the + button to create your first task'}
            </Text>
          </View>
        </View>
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          renderItem={renderTask}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}

      <ConfirmModal
        visible={deleteModalVisible}
        onClose={() => setDeleteModalVisible(false)}
        onConfirm={confirmDeleteTask}
        title="Delete Task"
        message={`Are you sure you want to delete "${taskToDelete?.title}"?`}
        confirmText="Delete"
        type="destructive"
        icon={Trash2}
      />

      <Modal
        visible={showFilters}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowFilters(false)}>
        <SafeAreaView className="flex-1 bg-background" edges={['top']}>
          <View className="flex-row items-center justify-between border-b border-border px-4 py-4">
            <Text className="text-xl font-bold text-foreground">Filters & Sort</Text>
            <Pressable onPress={() => setShowFilters(false)}>
              <X size={24} color={isDark ? '#fff' : '#000'} />
            </Pressable>
          </View>

          <View className="flex-1 px-4 py-4">
            <Text className="mb-3 text-sm font-semibold text-muted-foreground">SORT BY</Text>
            <View className="flex-row flex-wrap gap-2">
              {(['created_at', 'due_date', 'deadline', 'priority', 'title'] as const).map((option) => (
                <Pressable
                  key={option}
                  onPress={() => setSortBy(option)}
                  className={`rounded-full px-4 py-2 ${
                    sortBy === option ? 'bg-primary' : 'bg-secondary'
                  }`}>
                  <Text
                    className={`text-sm font-medium capitalize ${
                      sortBy === option ? 'text-primary-foreground' : 'text-foreground'
                    }`}>
                    {option.replace('_', ' ')}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text className="mb-3 mt-6 text-sm font-semibold text-muted-foreground">STATUS</Text>
            <View className="flex-row flex-wrap gap-2">
              {(['all', 'pending', 'in_progress', 'completed'] as const).map((status) => (
                <Pressable
                  key={status}
                  onPress={() => setFilterStatus(status)}
                  className={`rounded-full px-4 py-2 ${
                    filterStatus === status ? 'bg-primary' : 'bg-secondary'
                  }`}>
                  <Text
                    className={`text-sm font-medium capitalize ${
                      filterStatus === status ? 'text-primary-foreground' : 'text-foreground'
                    }`}>
                    {status.replace('_', ' ')}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text className="mb-3 mt-6 text-sm font-semibold text-muted-foreground">PRIORITY</Text>
            <View className="flex-row flex-wrap gap-2">
              {(['all', 'low', 'medium', 'high', 'urgent'] as const).map((priority) => (
                <Pressable
                  key={priority}
                  onPress={() => setFilterPriority(priority)}
                  className={`flex-row items-center gap-2 rounded-full px-4 py-2 ${
                    filterPriority === priority ? 'bg-primary' : 'bg-secondary'
                  }`}>
                  {priority !== 'all' && (
                    <View
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: PRIORITY_COLORS[priority as Priority] }}
                    />
                  )}
                  <Text
                    className={`text-sm font-medium capitalize ${
                      filterPriority === priority ? 'text-primary-foreground' : 'text-foreground'
                    }`}>
                    {priority}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              onPress={() => {
                setFilterStatus('all');
                setFilterPriority('all');
                setFilterCategory(null);
                setSortBy('created_at');
                setSortOrder('desc');
              }}
              className="mt-8 items-center rounded-xl border border-border py-3">
              <Text className="font-semibold text-foreground">Reset All Filters</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}
