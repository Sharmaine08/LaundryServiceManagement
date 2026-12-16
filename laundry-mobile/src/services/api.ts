
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Laravel API base URL
export const API_URL = 'http://10.104.6.253:8000/api';

const TOKEN_KEY = 'auth_token';

// Get saved authentication token
export async function getToken(): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      return localStorage.getItem(TOKEN_KEY);
    }

    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}

// Save authentication token
export async function saveToken(token: string): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.setItem(TOKEN_KEY, token);
    return;
  }

  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

// Remove authentication token
export async function removeToken(): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.removeItem(TOKEN_KEY);
    return;
  }

  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

// Main API request function
export async function apiRequest(
  endpoint: string,
  method: string = 'GET',
  body?: object
) {
  const token = await getToken();

  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const responseText = await response.text();

  let result: any;

  try {
    result = responseText ? JSON.parse(responseText) : {};
  } catch {
    throw new Error('The server returned an invalid response.');
  }

  if (!response.ok) {
    if (response.status === 422 && result.errors) {
      const firstError = Object.values(result.errors)
        .flat()
        .find((message) => typeof message === 'string');

      throw new Error(
        firstError ? String(firstError) : 'Please check your information.'
      );
    }

    throw new Error(
      result.message || `Request failed (${response.status}).`
    );
  }

  // Automatically save token after login or registration
  if (
    endpoint === '/login' ||
    endpoint === '/register'
  ) {
    const tokenFromResponse = result.data?.token;

    if (tokenFromResponse) {
      await saveToken(tokenFromResponse);
    }
  }

  return result;
}
