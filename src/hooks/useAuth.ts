import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { sendNotification } from '@/lib/notifications';

interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatar_url?: string | null;
}

interface AuthState {
  isLoggedIn: boolean;
  user: AuthUser | null;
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

  const loadProfile = useCallback(async (userId: string, email?: string) => {
    const { data: profile } = await supabase
      .from('profiles')
      .select('name, is_admin, avatar_url')
      .eq('id', userId)
      .single();

    setAuth({
      isLoggedIn: true,
      user: {
        id: userId,
        name: profile?.name || email?.split('@')[0] || 'User',
        email: email || '',
        avatar_url: (profile as any)?.avatar_url || null,
      },
      isGuest: false,
      isAdmin: !!profile?.is_admin,
      loading: false,
    });
  }, []);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        setShowAuthModal(false);
        setTimeout(() => loadProfile(session.user.id, session.user.email), 0);
      } else {
        setAuth({ isLoggedIn: false, user: null, isGuest: true, isAdmin: false, loading: false });
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        loadProfile(session.user.id, session.user.email);
      } else {
        setAuth(prev => ({ ...prev, loading: false }));
      }
    });

    return () => subscription.unsubscribe();
  }, [loadProfile]);

  const login = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast({ title: 'Login Failed', description: error.message, variant: 'destructive' });
      return false;
    }
    setShowAuthModal(false);
    toast({ title: 'Welcome back!' });
    // Send TG notification
    sendNotification('login', email, email.split('@')[0]);
    return true;
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) {
      toast({ title: 'Registration Failed', description: error.message, variant: 'destructive' });
      return false;
    }
    setShowAuthModal(false);
    toast({ title: 'Account created!', description: 'Please check your email to verify your account before logging in.' });
    // Send TG notification
    sendNotification('registration', email, name);
    return true;
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    toast({ title: 'Logged out' });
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
