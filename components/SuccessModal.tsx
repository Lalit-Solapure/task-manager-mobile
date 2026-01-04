import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { Check, X } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';

interface SuccessModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  message: string;
  buttonText?: string;
}

export function SuccessModal({
  visible,
  onClose,
  title,
  message,
  buttonText = 'Awesome!',
}: SuccessModalProps) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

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

            <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Check size={32} color="#6366f1" />
            </View>

            <Text className="text-xl font-bold text-foreground text-center">
              {title}
            </Text>
            
            <Text className="mt-2 text-center text-muted-foreground leading-5 px-2">
              {message}
            </Text>

            <View className="mt-8 w-full">
              <Pressable
                onPress={onClose}
                className="w-full items-center justify-center rounded-2xl bg-primary py-4 active:opacity-90"
              >
                  <Text className="font-semibold text-primary-foreground">{buttonText}</Text>
              </Pressable>
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
