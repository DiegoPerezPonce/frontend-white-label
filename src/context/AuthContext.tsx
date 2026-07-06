import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AuthUser, LoginDto } from '../types/api';
import {
  ApiError,
  loginRequest,
  logoutRequest,
  toStoredSession,
  verifySessionRequest,
} from '../services/authApi';
import {
  clearSession,
  isSessionExpired,
  loadSession,
  saveSession,
} from '../services/sessionStorage';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (dto: LoginDto) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const restoreSession = useCallback(async () => {
    const stored = loadSession();
    if (!stored) {
      return { user: null as AuthUser | null, done: true };
    }

    if (isSessionExpired(stored)) {
      clearSession();
      return { user: null as AuthUser | null, done: true };
    }

    try {
      const verified = await verifySessionRequest(stored.accessToken);
      saveSession({ ...stored, user: verified.user });
      return { user: verified.user, done: true };
    } catch {
      clearSession();
      return { user: null as AuthUser | null, done: true };
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    void restoreSession().then((result) => {
      if (!cancelled) {
        setUser(result.user);
        setIsLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [restoreSession]);

  const login = useCallback(async (dto: LoginDto) => {
    const response = await loginRequest(dto);
    const session = toStoredSession(response);
    saveSession(session);
    setUser(session.user);
  }, []);

  const logout = useCallback(async () => {
    const stored = loadSession();
    if (stored) {
      try {
        await logoutRequest(stored.accessToken);
      } catch (error) {
        if (!(error instanceof ApiError) || error.status !== 401) {
          throw error;
        }
      }
    }
    clearSession();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      login,
      logout,
    }),
    [user, isLoading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
