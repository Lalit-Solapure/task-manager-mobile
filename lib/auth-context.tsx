import { Session, User } from '@supabase/supabase-js';
import { useRouter, useSegments } from 'expo-router';
import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from './supabase';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  signUp: (email: string, password: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function useProtectedRoute(user: User | null, isLoading: boolean) {
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!user && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [user, segments, isLoading]);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    console.log('AuthProvider: Initializing session...');
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('AuthProvider: Session retrieved:', session?.user?.email || 'none');
      setSession(session);
      setUser(session?.user ?? null);
      setIsLoading(false);
    }).catch(err => {
      console.error('AuthProvider: Error getting session:', err);
      setIsLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      console.log('AuthProvider: Auth state changed:', _event, session?.user?.email || 'none');
      setSession(session);
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useProtectedRoute(user, isLoading);

  const signIn = async (email: string, password: string) => {
    console.log('SignIn attempt:', email);
    const { error, data } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    console.log('SignIn result:', { error, data });
    return { error: error as Error | null };
  };

  const signUp = async (email: string, password: string) => {
    console.log('SignUp attempt:', email);
    const { error, data } = await supabase.auth.signUp({
      email,
      password,
    });
    console.log('SignUp result:', { error, data });
    return { error: error as Error | null };
  };

  const signOut = async () => {
    console.log('SignOut attempt');
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('SignOut error:', error);
    } else {
      console.log('SignOut successful');
      setSession(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, session, isLoading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
