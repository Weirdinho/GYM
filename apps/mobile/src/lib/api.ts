import * as SecureStore from 'expo-secure-store';
import { getEncryptedLocalItem, setEncryptedLocalItem, removeEncryptedItemsWithPrefix } from './secureStorage';

const API_URL = (process.env.EXPO_PUBLIC_API_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'repwise_access_token';

export async function saveToken(token: string) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}
export async function readToken() {
  return SecureStore.getItemAsync(TOKEN_KEY);
}
export async function clearToken() {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  if (token) await removeEncryptedItemsWithPrefix('repwise_cache:' + token.split('.')[1] + ':');
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await readToken();
  const method = (options.method || 'GET').toUpperCase();
  const cacheKey = 'repwise_cache:' + (token ? token.split('.')[1] : 'public') + ':' + path;
  if (!API_URL) {
    if (method === 'GET') { const cached = await getEncryptedLocalItem(cacheKey); if (cached) return JSON.parse(cached) as T; }
    throw new Error('Set EXPO_PUBLIC_API_URL to your deployed REPWISE API URL.');
  }
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  headers.set('X-Requested-With', 'REPWISE-App');
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  let response: Response;
  try { response = await fetch(`${API_URL}${path}`, { ...options, headers }); }
  catch (error) {
    if (method === 'GET') { const cached = await getEncryptedLocalItem(cacheKey); if (cached) return JSON.parse(cached) as T; }
    throw error;
  }
  const body = await response.text();
  let data: any = {};
  try { data = body ? JSON.parse(body) : {}; } catch { data = { error: body }; }
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  if (method === 'GET') await setEncryptedLocalItem(cacheKey, JSON.stringify(data));
  return data as T;
}
