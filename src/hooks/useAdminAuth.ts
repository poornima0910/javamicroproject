import { useCallback, useEffect, useState } from 'react';

const AUTH_KEY = 'smartpark_admin_session';

export interface AdminSession {
  username: string;
  loginAt: string;
}

const DEMO_CREDENTIALS = { username: 'admin', password: 'admin123' };

function loadSession(): AdminSession | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? (JSON.parse(raw) as AdminSession) : null;
  } catch {
    return null;
  }
}

export function useAdminAuth() {
  const [session, setSession] = useState<AdminSession | null>(loadSession);

  useEffect(() => {
    if (session) localStorage.setItem(AUTH_KEY, JSON.stringify(session));
    else localStorage.removeItem(AUTH_KEY);
  }, [session]);

  const login = useCallback((username: string, password: string): boolean => {
    if (
      username.trim().toLowerCase() === DEMO_CREDENTIALS.username &&
      password === DEMO_CREDENTIALS.password
    ) {
      setSession({ username: DEMO_CREDENTIALS.username, loginAt: new Date().toISOString() });
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => setSession(null), []);

  return { session, login, logout };
}
