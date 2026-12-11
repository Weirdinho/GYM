import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api, clearToken, readToken, saveToken } from '../lib/api';

type User = { id: string; name: string; email: string; planTier: string; profile: { goal?: string; weightKg?: number; onboardingCompleted?: boolean } };
type AuthValue = { user: User | null; loading: boolean; signIn: (email: string, password: string) => Promise<void>; signUp: (name: string, email: string, password: string) => Promise<void>; signOut: () => Promise<void> };
const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: React.PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const token = await readToken();
        if (token) {
          const result = await api<{ user: User | null }>('/api/auth/me');
          if (alive) setUser(result.user);
        }
      } catch { await clearToken(); }
      finally { if (alive) setLoading(false); }
    })();
    return () => { alive = false; };
  }, []);
  const signIn = async (email: string, password: string) => {
    const result = await api<{ user: User; token: string }>('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    await saveToken(result.token); setUser(result.user);
  };
  const signUp = async (name: string, email: string, password: string) => {
    const result = await api<{ user: User; token: string }>('/api/auth/signup', { method: 'POST', body: JSON.stringify({ name, email, password }) });
    await saveToken(result.token); setUser(result.user);
  };
  const signOut = async () => { try { await api('/api/auth/logout', { method: 'POST' }); } finally { await clearToken(); setUser(null); } };
  const value = useMemo(() => ({ user, loading, signIn, signUp, signOut }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() { const value = useContext(AuthContext); if (!value) throw new Error('useAuth must be used inside AuthProvider'); return value; }
