import { useAuth } from '@/lib/auth-context';
import { Link, router } from 'expo-router';
import { CheckCircle2, Eye, EyeOff, Loader2, Mail, Lock, User } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function RegisterScreen() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleRegister = async () => {
      console.log('handleRegister called with:', email);
      if (!email || !password || !confirmPassword) {
        console.log('Validation failed: empty fields');
        Alert.alert('Error', 'Please fill in all fields');
        return;
      }
  
      if (password !== confirmPassword) {
        console.log('Validation failed: password mismatch');
        Alert.alert('Error', 'Passwords do not match');
        return;
      }
  
      if (password.length < 6) {
        console.log('Validation failed: password too short');
        Alert.alert('Error', 'Password must be at least 6 characters');
        return;
      }
  
      setIsLoading(true);
      try {
        console.log('Calling signUp...');
        const { error } = await signUp(email, password);
        console.log('signUp returned:', error);
        setIsLoading(false);
  
      if (error) {
        Alert.alert('Registration Failed', error.message);
      } else {
        console.log('Registration successful');
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          router.replace('/(auth)/login');
        }, 2000);
      }
    } catch (err) {
        console.error('handleRegister error:', err);
        setIsLoading(false);
        Alert.alert('Error', 'An unexpected error occurred');
      }
    };

  const iconColor = isDark ? '#a1a1aa' : '#71717a';

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
            <View className="flex-1 justify-center px-6 py-8">
              <View className="items-center mb-10">
                <View className="h-20 w-20 items-center justify-center rounded-3xl bg-primary mb-4">
                  <User size={40} color={isDark ? '#000' : '#fff'} />
                </View>
                <Text className="text-3xl font-bold text-foreground">Create Account</Text>
                <Text className="mt-2 text-center text-muted-foreground">
                  Sign up to start organizing your tasks
                </Text>
              </View>

              <View className="gap-4">
                <View className="gap-2">
                  <Text className="text-sm font-medium text-foreground">Email</Text>
                  <View className="flex-row items-center rounded-xl border border-input bg-card px-4">
                    <Mail size={20} color={iconColor} />
                    <TextInput
                      className="ml-3 flex-1 py-4 text-foreground"
                      placeholder="Enter your email"
                      placeholderTextColor={iconColor}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoComplete="email"
                      value={email}
                      onChangeText={setEmail}
                    />
                  </View>
                </View>

                <View className="gap-2">
                  <Text className="text-sm font-medium text-foreground">Password</Text>
                  <View className="flex-row items-center rounded-xl border border-input bg-card px-4">
                    <Lock size={20} color={iconColor} />
                    <TextInput
                      className="ml-3 flex-1 py-4 text-foreground"
                      placeholder="Create a password"
                      placeholderTextColor={iconColor}
                      secureTextEntry={!showPassword}
                      value={password}
                      onChangeText={setPassword}
                    />
                    <Pressable onPress={() => setShowPassword(!showPassword)}>
                      {showPassword ? (
                        <EyeOff size={20} color={iconColor} />
                      ) : (
                        <Eye size={20} color={iconColor} />
                      )}
                    </Pressable>
                  </View>
                </View>

                <View className="gap-2">
                  <Text className="text-sm font-medium text-foreground">Confirm Password</Text>
                  <View className="flex-row items-center rounded-xl border border-input bg-card px-4">
                    <Lock size={20} color={iconColor} />
                    <TextInput
                      className="ml-3 flex-1 py-4 text-foreground"
                      placeholder="Confirm your password"
                      placeholderTextColor={iconColor}
                      secureTextEntry={!showPassword}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                    />
                  </View>
                </View>

                <Pressable
                  onPress={handleRegister}
                  disabled={isLoading}
                  className="mt-4 flex-row items-center justify-center rounded-xl bg-primary py-4 active:opacity-80">
                  {isLoading ? (
                    <View>
                      <Loader2 size={24} color={isDark ? '#000' : '#fff'} />
                    </View>
                  ) : (
                    <Text className="text-lg font-semibold text-primary-foreground">
                      Create Account
                    </Text>
                  )}
                </Pressable>
              </View>

              <View
                className="mt-8 flex-row items-center justify-center">
                <Text className="text-muted-foreground">Already have an account? </Text>
                <Link href="/(auth)/login" asChild>
                  <Pressable>
                    <Text className="font-semibold text-primary">Sign In</Text>
                  </Pressable>
                </Link>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        {showSuccess && (
          <View className="absolute inset-0 items-center justify-center bg-background/80">
            <View className="items-center rounded-3xl bg-card p-10 shadow-xl border border-border">
              <View className="h-20 w-20 items-center justify-center rounded-full bg-primary mb-4">
                <CheckCircle2 size={40} color={isDark ? '#000' : '#fff'} />
              </View>
              <Text className="text-2xl font-bold text-foreground">Success!</Text>
              <Text className="mt-2 text-center text-muted-foreground">
                Your account has been created.
              </Text>
            </View>
          </View>
        )}
      </SafeAreaView>
    );
  }
