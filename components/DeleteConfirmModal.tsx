import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { X, LucideIcon } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';

interface ConfirmModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'destructive' | 'primary';
  icon: LucideIcon;
}

export function ConfirmModal({
  visible,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'primary',
  icon: Icon,
}: ConfirmModalProps) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const accentColor = type === 'destructive' ? '#ef4444' : '#6366f1';
  const accentBg = type === 'destructive' ? 'bg-destructive/10' : 'bg-primary/10';
  const buttonBg = type === 'destructive' ? 'bg-destructive' : 'bg-primary';

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <Pressable 
        className="flex-1 items-center justify-center bg-black/50 px-6"
        onPress={onClose}
      >
        <Pressable 
          className="w-full max-w-sm overflow-hidden rounded-3xl bg-card shadow-xl border border-border"
          onPress={(e) => e.stopPropagation()}
        >
          <View className="relative p-6 pt-8 items-center">
            <Pressable 
              onPress={onClose}
              className="absolute right-4 top-4 h-8 w-8 items-center justify-center rounded-full bg-muted/20"
            >
              <X size={18} color={isDark ? '#a1a1aa' : '#71717a'} />
            </Pressable>

            <View className={`mb-4 h-16 w-16 items-center justify-center rounded-full ${accentBg}`}>
              <Icon size={32} color={accentColor} />
            </View>

            <Text className="text-xl font-bold text-foreground text-center">
              {title}
            </Text>
            
            <Text className="mt-2 text-center text-muted-foreground leading-5 px-2">
              {message}
            </Text>

            <View className="mt-8 w-full flex-row gap-3">
              <Pressable
                onPress={onClose}
                className="flex-1 items-center justify-center rounded-2xl border border-border bg-card py-4 active:bg-muted"
              >
                <Text className="font-semibold text-foreground">{cancelText}</Text>
              </Pressable>
              
                <Pressable
                  onPress={() => {
                    onConfirm();
                    onClose();
                  }}
                  className={`flex-1 items-center justify-center rounded-2xl ${buttonBg} py-4 active:opacity-90`}
                >
                  <Text className={`font-semibold ${type === 'destructive' ? 'text-white' : 'text-primary-foreground'}`}>{confirmText}</Text>
                </Pressable>
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
