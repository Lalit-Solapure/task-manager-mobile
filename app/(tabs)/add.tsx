import { useTaskStore } from '../../lib/task-store';
import { Priority, CATEGORY_COLORS } from '../../lib/types';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import {
  AlertCircle,
  Calendar,
  ChevronDown,
  Loader2,
  Tag,
  X,
} from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import React, { useState, useCallback } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SuccessModal } from '../../components/SuccessModal';

const PRIORITY_OPTIONS: { label: string; value: Priority; color: string }[] = [
  { label: 'Low', value: 'low', color: '#22c55e' },
  { label: 'Medium', value: 'medium', color: '#eab308' },
  { label: 'High', value: 'high', color: '#f97316' },
  { label: 'Urgent', value: 'urgent', color: '#ef4444' },
];

export default function AddTaskScreen() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { createTask, categories, fetchCategories } = useTaskStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [deadline, setDeadline] = useState<Date | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const [showPriorityPicker, setShowPriorityPicker] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showDueDatePicker, setShowDueDatePicker] = useState(false);
  const [showDeadlinePicker, setShowDeadlinePicker] = useState(false);

  const [tempDueDate, setTempDueDate] = useState<string>(
    dueDate ? dueDate.toISOString().split('T')[0] : ''
  );
  const [tempDeadline, setTempDeadline] = useState<string>(
    deadline ? deadline.toISOString().split('T')[0] : ''
  );

  const resetForm = useCallback(() => {
    setTitle('');
    setDescription('');
    setPriority('medium');
    setCategoryId(null);
    setDueDate(null);
    setDeadline(null);
    setTempDueDate('');
    setTempDeadline('');
    setTags([]);
    setTagInput('');
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchCategories();
      resetForm();
    }, [fetchCategories, resetForm])
  );

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a task title');
      return;
    }

    setIsLoading(true);
    try {
      await createTask({
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        category_id: categoryId || undefined,
        due_date: dueDate?.toISOString(),
        deadline: deadline?.toISOString(),
        tags: tags.length > 0 ? tags : undefined,
      });
      setIsLoading(false);
      resetForm();
      setShowSuccessModal(true);
    } catch (error: any) {
      setIsLoading(false);
      Alert.alert('Error', error.message || 'Failed to create task');
    }
  };

  const handleSuccessClose = () => {
    setShowSuccessModal(false);
    router.back();
  };

  const iconColor = isDark ? '#a1a1aa' : '#71717a';
  const selectedCategory = categories.find((c) => c.id === categoryId);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1">
        <View className="flex-row items-center justify-between border-b border-border px-4 py-4">
          <Pressable onPress={() => router.back()}>
            <X size={24} color={isDark ? '#fff' : '#000'} />
          </Pressable>
          <Text className="text-lg font-bold text-foreground">New Task</Text>
          <Pressable
            onPress={handleSubmit}
            disabled={isLoading}
            className="rounded-lg bg-primary px-4 py-2">
            {isLoading ? (
              <Loader2 size={18} color={isDark ? '#000' : '#fff'} />
            ) : (
              <Text className="font-semibold text-primary-foreground">Save</Text>
            )}
          </Pressable>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="gap-5 px-4 py-6">
            <View>
              <Text className="mb-2 text-sm font-medium text-foreground">Title *</Text>
              <TextInput
                className="rounded-xl border border-input bg-card px-4 py-4 text-base text-foreground"
                placeholder="What needs to be done?"
                placeholderTextColor={iconColor}
                value={title}
                onChangeText={setTitle}
              />
            </View>

            <View>
              <Text className="mb-2 text-sm font-medium text-foreground">Description</Text>
              <TextInput
                className="rounded-xl border border-input bg-card px-4 py-4 text-base text-foreground"
                placeholder="Add more details..."
                placeholderTextColor={iconColor}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                style={{ minHeight: 100 }}
              />
            </View>

            <View>
              <Text className="mb-2 text-sm font-medium text-foreground">Priority</Text>
              <Pressable
                onPress={() => setShowPriorityPicker(true)}
                className="flex-row items-center justify-between rounded-xl border border-input bg-card px-4 py-4">
                <View className="flex-row items-center gap-3">
                  <View
                    className="h-3 w-3 rounded-full"
                    style={{
                      backgroundColor: PRIORITY_OPTIONS.find((p) => p.value === priority)?.color,
                    }}
                  />
                  <Text className="text-base text-foreground capitalize">{priority}</Text>
                </View>
                <ChevronDown size={20} color={iconColor} />
              </Pressable>
            </View>

            <View>
              <Text className="mb-2 text-sm font-medium text-foreground">Category</Text>
              <Pressable
                onPress={() => setShowCategoryPicker(true)}
                className="flex-row items-center justify-between rounded-xl border border-input bg-card px-4 py-4">
                <Text className="text-base text-foreground">
                  {selectedCategory?.name || 'Select category'}
                </Text>
                <ChevronDown size={20} color={iconColor} />
              </Pressable>
            </View>

              <View>
                <Text className="mb-2 text-sm font-medium text-foreground">Due Date</Text>
                {Platform.OS === 'web' ? (
                  <View className="rounded-xl border border-input bg-card px-4 py-2">
                    <input
                      type="date"
                      style={{
                        backgroundColor: 'transparent',
                        color: isDark ? '#fff' : '#000',
                        border: 'none',
                        outline: 'none',
                        width: '100%',
                        height: '100%',
                        fontSize: '16px',
                        fontFamily: 'inherit',
                      }}
                      value={tempDueDate}
                      onChange={(e) => {
                        const val = e.target.value;
                        setTempDueDate(val);
                        if (val) {
                          setDueDate(new Date(val));
                        } else {
                          setDueDate(null);
                        }
                      }}
                    />
                  </View>
                ) : (
                  <Pressable
                    onPress={() => setShowDueDatePicker(true)}
                    className="flex-row items-center justify-between rounded-xl border border-input bg-card px-4 py-4">
                    <View className="flex-row items-center gap-3">
                      <Calendar size={20} color={iconColor} />
                      <Text className="text-base text-foreground">
                        {dueDate ? dueDate.toLocaleDateString() : 'Set due date'}
                      </Text>
                    </View>
                    {dueDate && (
                      <Pressable onPress={() => {
                        setDueDate(null);
                        setTempDueDate('');
                      }}>
                        <X size={18} color={iconColor} />
                      </Pressable>
                    )}
                  </Pressable>
                )}
              </View>

              <View>
                <Text className="mb-2 text-sm font-medium text-foreground">Deadline</Text>
                {Platform.OS === 'web' ? (
                  <View className="rounded-xl border border-input bg-card px-4 py-2">
                    <input
                      type="date"
                      style={{
                        backgroundColor: 'transparent',
                        color: isDark ? '#fff' : '#000',
                        border: 'none',
                        outline: 'none',
                        width: '100%',
                        height: '100%',
                        fontSize: '16px',
                        fontFamily: 'inherit',
                      }}
                      value={tempDeadline}
                      onChange={(e) => {
                        const val = e.target.value;
                        setTempDeadline(val);
                        if (val) {
                          setDeadline(new Date(val));
                        } else {
                          setDeadline(null);
                        }
                      }}
                    />
                  </View>
                ) : (
                  <Pressable
                    onPress={() => setShowDeadlinePicker(true)}
                    className="flex-row items-center justify-between rounded-xl border border-input bg-card px-4 py-4">
                    <View className="flex-row items-center gap-3">
                      <AlertCircle size={20} color={iconColor} />
                      <Text className="text-base text-foreground">
                        {deadline ? deadline.toLocaleDateString() : 'Set deadline'}
                      </Text>
                    </View>
                    {deadline && (
                      <Pressable onPress={() => {
                        setDeadline(null);
                        setTempDeadline('');
                      }}>
                        <X size={18} color={iconColor} />
                      </Pressable>
                    )}
                  </Pressable>
                )}
              </View>


            <View>
              <Text className="mb-2 text-sm font-medium text-foreground">Tags</Text>
              <View className="flex-row items-center rounded-xl border border-input bg-card px-4">
                <Tag size={20} color={iconColor} />
                <TextInput
                  className="ml-3 flex-1 py-4 text-base text-foreground"
                  placeholder="Add a tag..."
                  placeholderTextColor={iconColor}
                  value={tagInput}
                  onChangeText={setTagInput}
                  onSubmitEditing={handleAddTag}
                  returnKeyType="done"
                />
                {tagInput.length > 0 && (
                  <Pressable onPress={handleAddTag} className="rounded-lg bg-primary px-3 py-1">
                    <Text className="text-sm font-medium text-primary-foreground">Add</Text>
                  </Pressable>
                )}
              </View>
              {tags.length > 0 && (
                <View className="mt-3 flex-row flex-wrap gap-2">
                  {tags.map((tag) => (
                    <View
                      key={tag}
                      className="flex-row items-center gap-1 rounded-full bg-primary/10 px-3 py-1.5">
                      <Text className="text-sm text-primary">#{tag}</Text>
                      <Pressable onPress={() => handleRemoveTag(tag)}>
                        <X size={14} color={isDark ? '#fff' : '#000'} />
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={showPriorityPicker}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowPriorityPicker(false)}>
        <SafeAreaView className="flex-1 bg-background" edges={['top']}>
          <View className="flex-row items-center justify-between border-b border-border px-4 py-4">
            <Text className="text-lg font-bold text-foreground">Select Priority</Text>
            <Pressable onPress={() => setShowPriorityPicker(false)}>
              <X size={24} color={isDark ? '#fff' : '#000'} />
            </Pressable>
          </View>
          <View className="p-4">
            {PRIORITY_OPTIONS.map((option) => (
              <Pressable
                key={option.value}
                onPress={() => {
                  setPriority(option.value);
                  setShowPriorityPicker(false);
                }}
                className={`mb-2 flex-row items-center gap-3 rounded-xl border p-4 ${
                  priority === option.value ? 'border-primary bg-primary/10' : 'border-border bg-card'
                }`}>
                <View
                  className="h-4 w-4 rounded-full"
                  style={{ backgroundColor: option.color }}
                />
                <Text className="flex-1 text-base font-medium text-foreground">{option.label}</Text>
                {priority === option.value && (
                  <View className="h-5 w-5 items-center justify-center rounded-full bg-primary">
                    <Text className="text-xs text-primary-foreground">✓</Text>
                  </View>
                )}
              </Pressable>
            ))}
          </View>
        </SafeAreaView>
      </Modal>

      <Modal
        visible={showCategoryPicker}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowCategoryPicker(false)}>
        <SafeAreaView className="flex-1 bg-background" edges={['top']}>
          <View className="flex-row items-center justify-between border-b border-border px-4 py-4">
            <Text className="text-lg font-bold text-foreground">Select Category</Text>
            <Pressable onPress={() => setShowCategoryPicker(false)}>
              <X size={24} color={isDark ? '#fff' : '#000'} />
            </Pressable>
          </View>
          <View className="p-4">
            <Pressable
              onPress={() => {
                setCategoryId(null);
                setShowCategoryPicker(false);
              }}
              className={`mb-2 flex-row items-center gap-3 rounded-xl border p-4 ${
                categoryId === null ? 'border-primary bg-primary/10' : 'border-border bg-card'
              }`}>
              <Text className="flex-1 text-base font-medium text-foreground">No Category</Text>
            </Pressable>
            <ScrollView>
              {categories.map((cat) => (
                <Pressable
                  key={cat.id}
                  onPress={() => {
                    setCategoryId(cat.id);
                    setShowCategoryPicker(false);
                  }}
                  className={`mb-2 flex-row items-center gap-3 rounded-xl border p-4 ${
                    categoryId === cat.id ? 'border-primary bg-primary/10' : 'border-border bg-card'
                  }`}>
                  <View className="h-4 w-4 rounded-full" style={{ backgroundColor: cat.color }} />
                  <Text className="flex-1 text-base font-medium text-foreground">{cat.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </SafeAreaView>
      </Modal>

      {showDueDatePicker && (
        <DateTimePicker
          value={dueDate || new Date()}
          mode="date"
          display="default"
          onChange={(event, date) => {
            setShowDueDatePicker(false);
            if (date) setDueDate(date);
          }}
        />
      )}

      {showDeadlinePicker && (
        <DateTimePicker
          value={deadline || new Date()}
          mode="date"
          display="default"
          onChange={(event, date) => {
            setShowDeadlinePicker(false);
            if (date) setDeadline(date);
          }}
        />
      )}

      <SuccessModal
        visible={showSuccessModal}
        onClose={handleSuccessClose}
        title="Task Created!"
        message="Your new task has been successfully added to your list."
      />
    </SafeAreaView>
  );
}
