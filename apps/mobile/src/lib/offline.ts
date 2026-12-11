import { getEncryptedLocalItem, setEncryptedLocalItem } from './secureStorage';
import { api } from './api';
type QueuedMutation = { id: string; userId: string; path: string; body: Record<string, unknown>; createdAt: string };
const KEY = 'repwise_offline_mutations';
async function readQueue(): Promise<QueuedMutation[]> { try { return JSON.parse((await getEncryptedLocalItem(KEY)) || '[]') as QueuedMutation[]; } catch { return []; } }
async function writeQueue(queue: QueuedMutation[]) { await setEncryptedLocalItem(KEY, JSON.stringify(queue)); }
function isNetworkFailure(error: unknown) { if (error instanceof TypeError) return true; const m = error instanceof Error ? error.message.toLowerCase() : ''; return m.includes('network request failed') || m.includes('network error') || m.includes('failed to fetch'); }
export async function mutateOrQueue<T>(userId: string, path: string, body: Record<string, unknown>): Promise<{ data?: T; queued: boolean }> {
  const mutation = { ...body, clientMutationId: String(body.clientMutationId || ('mob-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10)) ) };
  try { return { data: await api<T>(path, { method: 'POST', body: JSON.stringify(mutation) }), queued: false }; }
  catch (error) { if (!isNetworkFailure(error)) throw error; const queue = await readQueue(); queue.push({ id: String(mutation.clientMutationId), userId, path, body: mutation, createdAt: new Date().toISOString() }); await writeQueue(queue); return { queued: true }; }
}
export async function flushOfflineQueue(userId: string): Promise<{ synced: number; pending: number }> {
  const queue = await readQueue(); const remaining: QueuedMutation[] = []; let synced = 0;
  for (let i = 0; i < queue.length; i++) { const item = queue[i]; if (item.userId !== userId) { remaining.push(item); continue; }
    try { await api(item.path, { method: 'POST', body: JSON.stringify(item.body) }); synced++; }
    catch (error) { remaining.push(item); if (isNetworkFailure(error)) { remaining.push(...queue.slice(i + 1)); break; } }
  }
  await writeQueue(remaining); return { synced, pending: remaining.filter(item => item.userId === userId).length };
}
export async function getPendingMutationCount(userId: string) { return (await readQueue()).filter(item => item.userId === userId).length; }
export async function clearUserOfflineQueue(userId: string) { await writeQueue((await readQueue()).filter(item => item.userId !== userId)); }