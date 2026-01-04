import { supabase } from './supabase';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

const getBackendUrl = () => {
  // Priority 1: Environment variable
  if (process.env.EXPO_PUBLIC_BACKEND_URL) {
    return process.env.EXPO_PUBLIC_BACKEND_URL;
  }
  
  // Priority 2: Web platform
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') {
      return `http://${window.location.hostname}:3002`;
    }
    return 'http://localhost:3002';
  }
  
    // Priority 3: Android Emulator / iOS Simulator / Physical Device
    // Try different ways to get the host IP
    const hostUri = Constants.expoConfig?.hostUri || 
                   (Constants as any).manifest?.hostUri || 
                   (Constants as any).manifest2?.extra?.expoGo?.debuggerHost;
                   
    console.log('[API] hostUri:', hostUri);

    if (hostUri) {
      const ip = hostUri.split(':')[0];
      if (ip && ip !== 'localhost' && ip !== '127.0.0.1') {
        return `http://${ip}:3002`;
      }
    }

    // Fallback for Android Emulator (10.0.2.2 is the host loopback)
    if (Platform.OS === 'android') {
      console.log('[API] Using Android loopback 10.0.2.2');
      return 'http://10.0.2.2:3002';
    }

    return 'http://localhost:3002';
  };

  const BACKEND_URL = getBackendUrl();
  console.log('[API] BACKEND_URL:', BACKEND_URL);


export async function apiRequest<T = any>(endpoint: string, options?: RequestInit): Promise<T> {
  const sanitizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${BACKEND_URL}${sanitizedEndpoint}`;

  let token: string | undefined;
  try {
    const { data: { session } } = await supabase.auth.getSession();
    token = session?.access_token;
  } catch (e) {
    // Ignore session errors
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options?.headers,
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      let errorDetail = '';
      try {
        const errorData = await response.json();
        errorDetail = errorData.error || errorData.message || '';
      } catch (e) {
        errorDetail = await response.text();
      }
      throw new Error(errorDetail || `API request failed: ${response.statusText}`);
    }

    return response.json();
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('API request timed out. Please check if the backend is running and your network connection.');
    }
    console.error(`[API Error] ${url}:`, error.message);
    throw error;
  }
}

export { BACKEND_URL };
