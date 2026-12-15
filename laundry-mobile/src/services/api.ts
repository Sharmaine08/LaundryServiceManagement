
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Laravel API base URL
export const API_URL = 'http://10.104.6.253:8000/api';

async function getToken() {
  if (Platform.OS === 'web') {
    return null;
  }

  return await SecureStore.getItemAsync('auth_token');
}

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

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong.');
  }

  return data;
}

export async function saveToken(token: string) {
  if (Platform.OS !== 'web') {
    await SecureStore.setItemAsync('auth_token', token);
  }
}

export async function removeToken() {
  if (Platform.OS !== 'web') {
    await SecureStore.deleteItemAsync('auth_token');
  }
}
