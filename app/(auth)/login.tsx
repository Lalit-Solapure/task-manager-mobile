import { useAuth } from '@/lib/auth-context';
import { Link, router } from 'expo-router';
import { CheckCircle2, Eye, EyeOff, Loader2, Mail, Lock } from 'lucide-react-native';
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

export default function LoginScreen() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

    const handleLogin = async () => {
      console.log('handleLogin called with:', email);
      if (!email || !password) {
        console.log('Validation failed: empty fields');
        Alert.alert('Error', 'Please fill in all fields');
        return;
      }
  
      setIsLoading(true);
      try {
        console.log('Calling signIn...');
        const { error } = await signIn(email, password);
        console.log('signIn returned:', error);
        setIsLoading(false);
  
          if (error) {
            Alert.alert('Login Failed', error.message);
          } else {
            console.log('Login successful, navigating...');
            Alert.alert('Success', 'Logged in successfully!');
            router.replace('/(tabs)');
          }
      } catch (err) {
        console.error('handleLogin error:', err);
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
                  <CheckCircle2 size={40} color={isDark ? '#000' : '#fff'} />
                </View>
                <Text className="text-3xl font-bold text-foreground">Welcome Back</Text>
                <Text className="mt-2 text-center text-muted-foreground">
                  Sign in to continue managing your tasks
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
                      placeholder="Enter your password"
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

                <Pressable
                  onPress={handleLogin}
                  disabled={isLoading}
                  className="mt-4 flex-row items-center justify-center rounded-xl bg-primary py-4 active:opacity-80">
                  {isLoading ? (
                    <View>
                      <Loader2 size={24} color={isDark ? '#000' : '#fff'} />
                    </View>
                  ) : (
                    <Text className="text-lg font-semibold text-primary-foreground">Sign In</Text>
                  )}
                </Pressable>
              </View>

              <View
                className="mt-8 flex-row items-center justify-center">
                <Text className="text-muted-foreground">Don't have an account? </Text>
                <Link href="/(auth)/register" asChild>
                  <Pressable>
                    <Text className="font-semibold text-primary">Sign Up</Text>
                  </Pressable>
                </Link>
              </View>
            </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
