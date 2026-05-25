import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { useGameStore } from '@/store/gameStore';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, username: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: Error | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const configured = isSupabaseConfigured();
  const syncWithCloud = useGameStore(s => s.syncWithCloud);
  const setCurrentUser = useGameStore(s => s.setCurrentUser);

  useEffect(() => {
    if (!configured) {
      setLoading(false);
      return;
    }

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);

      // Sync scores on session restore
      if (session?.user) {
        const username = session.user.user_metadata?.username || session.user.email?.split('@')[0] || '';
        setCurrentUser(session.user.id, username);
        syncWithCloud(session.user.id, username);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);

      if (session?.user && _event === 'SIGNED_IN') {
        const username = session.user.user_metadata?.username || session.user.email?.split('@')[0] || '';
        setCurrentUser(session.user.id, username);
        syncWithCloud(session.user.id, username);
      }

      if (_event === 'SIGNED_OUT') {
        setCurrentUser(null, null);
      }
    });

    return () => subscription.unsubscribe();
  }, [configured, syncWithCloud]);

  const signIn = async (email: string, password: string) => {
    if (!configured) return { error: new Error('Supabase not configured') };
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? new Error(error.message) : null };
  };

  const signUp = async (email: string, password: string, username: string) => {
    if (!configured) return { error: new Error('Supabase not configured') };
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { username } },
    });
    return { error: error ? new Error(error.message) : null };
  };

  const signOut = async () => {
    if (!configured) return;
    await supabase.auth.signOut();
  };

  const resetPassword = async (email: string) => {
    if (!configured) return { error: new Error('Supabase not configured') };
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    return { error: error ? new Error(error.message) : null };
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, isConfigured: configured, signIn, signUp, signOut, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
