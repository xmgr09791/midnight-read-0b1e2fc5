import { useState, useCallback, useEffect } from 'react';
import { toast } from '@/hooks/use-toast';

interface AuthState {
  isLoggedIn: boolean;
  user: { id: string; name: string; email: string } | null;
  isGuest: boolean;
  isAdmin: boolean;
  loading: boolean;
}

export function useAuth() {
  const [auth, setAuth] = useState<AuthState>({
    isLoggedIn: false,
    user: null,
    isGuest: true,
    isAdmin: false,
    loading: true,
  });
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Load session
  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/auth/me', { credentials: 'include' });
        const data = await res.json();
        if (data?.user) {
          setAuth({
            isLoggedIn: true,
            user: data.user,
            isGuest: false,
            isAdmin: !!data.isAdmin,
            loading: false,
          });
        } else {
          setAuth({ isLoggedIn: false, user: null, isGuest: true, isAdmin: false, loading: false });
        }
      } catch {
        setAuth(prev => ({ ...prev, loading: false }));
      }
    };
    load();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Login Failed', description: data?.error || 'Invalid credentials', variant: 'destructive' });
        return false;
      }
      setAuth({
        isLoggedIn: true,
        user: data.user,
        isGuest: false,
        isAdmin: !!data.isAdmin,
        loading: false,
      });
      setShowAuthModal(false);
      toast({ title: 'Welcome back!' });
      return true;
    } catch {
      toast({ title: 'Login Failed', description: 'Network error', variant: 'destructive' });
      return false;
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Registration Failed', description: data?.error || 'Could not register', variant: 'destructive' });
        return false;
      }
      setAuth({
        isLoggedIn: true,
        user: data.user,
        isGuest: false,
        isAdmin: !!data.isAdmin,
        loading: false,
      });
      setShowAuthModal(false);
      toast({ title: 'Account created!', description: 'You are now logged in.' });
      return true;
    } catch {
      toast({ title: 'Registration Failed', description: 'Network error', variant: 'destructive' });
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } finally {
      setAuth({ isLoggedIn: false, user: null, isGuest: true, isAdmin: false, loading: false });
      toast({ title: 'Logged out' });
    }
  }, []);

  const requireAuth = useCallback((): boolean => {
    if (!auth.isLoggedIn) {
      setShowAuthModal(true);
      return false;
    }
    return true;
  }, [auth.isLoggedIn]);

  return {
    ...auth,
    showAuthModal,
    setShowAuthModal,
    login,
    register,
    logout,
    requireAuth,
  };
}
