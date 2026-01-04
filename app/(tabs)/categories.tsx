import { useTaskStore } from '../../lib/task-store';
import { Category, CATEGORY_COLORS } from '../../lib/types';
import { useFocusEffect } from '@react-navigation/native';
import { FolderOpen, Loader2, Plus, Trash2, X } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
    Pressable,
    RefreshControl,
    Text,
    TextInput,
    View,
    Platform,
  } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Swipeable, GestureHandlerRootView } from 'react-native-gesture-handler';
import { ConfirmModal } from '../../components/DeleteConfirmModal';
import { SuccessModal } from '../../components/SuccessModal';

export default function CategoriesScreen() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { categories, fetchCategories, createCategory, deleteCategory, tasks } = useTaskStore();

  const [showAddModal, setShowAddModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [selectedColor, setSelectedColor] = useState(CATEGORY_COLORS[0]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<{ id: string; name: string } | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchCategories();
    }, [fetchCategories])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchCategories();
    } finally {
      setRefreshing(false);
    }
  }, [fetchCategories]);

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) {
      Alert.alert('Error', 'Please enter a category name');
      return;
    }

    setIsLoading(true);
    try {
      await createCategory({
        name: newCategoryName.trim(),
        color: selectedColor,
      });
      setIsLoading(false);
      setNewCategoryName('');
      setSelectedColor(CATEGORY_COLORS[0]);
      setShowAddModal(false);
      setShowSuccessModal(true);
    } catch (error: any) {
      setIsLoading(false);
      Alert.alert('Error', error.message || 'Failed to create category');
    }
  };

  const handleDeleteCategory = (id: string, name: string) => {
    setCategoryToDelete({ id, name });
    setDeleteModalVisible(true);
  };

  const confirmDeleteCategory = async () => {
    if (!categoryToDelete) return;
    try {
      await deleteCategory(categoryToDelete.id);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to delete category');
    } finally {
      setCategoryToDelete(null);
    }
  };

  const getTaskCount = (categoryId: string) => {
    return tasks.filter((t) => t.category_id === categoryId).length;
  };

  const iconColor = isDark ? '#a1a1aa' : '#71717a';

  const renderRightActions = (category: Category) => (
    <View className="ml-3 h-full w-20" collapsable={false}>
      <Pressable
        onPress={() => handleDeleteCategory(category.id, category.name)}
        className="h-full w-full items-center justify-center rounded-xl bg-destructive">
        <Trash2 size={24} color="#fff" />
      </Pressable>
    </View>
  );

    const renderCategory = ({ item }: { item: Category }) => {
      const taskCount = getTaskCount(item.id);

      return (
        <View className="mb-3" collapsable={false}>
            <Swipeable 
              renderRightActions={() => renderRightActions(item)}
              containerStyle={{ borderRadius: 16 }}
            >
              <View 
                className="flex-row items-center rounded-2xl border border-border bg-card">
                <Pressable
                  onLongPress={() => handleDeleteCategory(item.id, item.name)}
                  delayLongPress={500}
                  collapsable={false} 
                  className="flex-1 flex-row items-center p-4">
                  <View
                    className="h-12 w-12 items-center justify-center rounded-xl"
                    style={{ backgroundColor: item.color + '20' }}>
                    <FolderOpen size={24} color={item.color} />
                  </View>
                  <View className="ml-4 flex-1">
                    <Text className="text-base font-semibold text-foreground">{item.name}</Text>
                    <Text className="text-sm text-muted-foreground">
                      {taskCount} {taskCount === 1 ? 'task' : 'tasks'}
                    </Text>
                  </View>
                  <View
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                </Pressable>
                
                <View className="pr-4">
                  <Pressable
                    onPress={() => handleDeleteCategory(item.id, item.name)}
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

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="flex-row items-center justify-between px-4 pb-4 pt-6">
        <View>
          <Text className="text-2xl font-bold text-foreground">Categories</Text>
          <Text className="text-sm text-muted-foreground">
            {categories.length} {categories.length === 1 ? 'category' : 'categories'}
          </Text>
        </View>
        <Pressable
          onPress={() => setShowAddModal(true)}
          className="h-10 w-10 items-center justify-center rounded-full bg-primary">
          <Plus size={20} color={isDark ? '#000' : '#fff'} />
        </Pressable>
      </View>

      {categories.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <FolderOpen size={64} color={iconColor} />
          <Text className="mt-4 text-center text-lg font-semibold text-foreground">
            No categories yet
          </Text>
          <Text className="mt-2 text-center text-muted-foreground">
            Create categories to organize your tasks better
          </Text>
          <Pressable
            onPress={() => setShowAddModal(true)}
            className="mt-6 rounded-xl bg-primary px-6 py-3">
            <Text className="font-semibold text-primary-foreground">Create Category</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={categories}
          keyExtractor={(item) => item.id}
          renderItem={renderCategory}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}

      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddModal(false)}>
        <SafeAreaView className="flex-1 bg-background" edges={['top']}>
          <View className="flex-row items-center justify-between border-b border-border px-4 py-4">
            <Pressable onPress={() => setShowAddModal(false)}>
              <X size={24} color={isDark ? '#fff' : '#000'} />
            </Pressable>
            <Text className="text-lg font-bold text-foreground">New Category</Text>
            <Pressable
              onPress={handleCreateCategory}
              disabled={isLoading}
              className="rounded-lg bg-primary px-4 py-2">
              {isLoading ? (
                <Loader2 size={18} color={isDark ? '#000' : '#fff'} />
              ) : (
                <Text className="font-semibold text-primary-foreground">Save</Text>
              )}
            </Pressable>
          </View>

          <View className="p-4">
            <View>
              <Text className="mb-2 text-sm font-medium text-foreground">Category Name</Text>
              <TextInput
                className="rounded-xl border border-input bg-card px-4 py-4 text-base text-foreground"
                placeholder="Enter category name"
                placeholderTextColor={iconColor}
                value={newCategoryName}
                onChangeText={setNewCategoryName}
              />
            </View>

            <View className="mt-6">
              <Text className="mb-3 text-sm font-medium text-foreground">Color</Text>
              <View className="flex-row flex-wrap gap-3">
                {CATEGORY_COLORS.map((color) => (
                  <Pressable
                    key={color}
                    onPress={() => setSelectedColor(color)}
                    className={`h-12 w-12 items-center justify-center rounded-xl ${
                      selectedColor === color ? 'border-2 border-foreground' : ''
                    }`}
                    style={{ backgroundColor: color }}>
                    {selectedColor === color && (
                      <Text className="text-lg text-white">✓</Text>
                    )}
                  </Pressable>
                ))}
              </View>
            </View>

            <View className="mt-8 items-center rounded-2xl border border-border bg-card p-6">
              <View
                className="h-16 w-16 items-center justify-center rounded-xl"
                style={{ backgroundColor: selectedColor + '20' }}>
                <FolderOpen size={32} color={selectedColor} />
              </View>
              <Text className="mt-3 text-lg font-semibold text-foreground">
                {newCategoryName || 'Category Preview'}
              </Text>
            </View>
            </View>
          </SafeAreaView>
        </Modal>

        <ConfirmModal
          visible={deleteModalVisible}
          onClose={() => setDeleteModalVisible(false)}
          onConfirm={confirmDeleteCategory}
          title="Delete Category"
          message={`Are you sure you want to delete "${categoryToDelete?.name}"? Tasks in this category will not be deleted.`}
          confirmText="Delete"
          type="destructive"
          icon={Trash2}
        />

        <SuccessModal
          visible={showSuccessModal}
          onClose={() => setShowSuccessModal(false)}
          title="Category Created!"
          message="Your new category is ready to organize your tasks."
        />
      </SafeAreaView>
    );
  }
