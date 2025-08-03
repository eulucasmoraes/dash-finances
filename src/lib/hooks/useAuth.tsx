'use client';

import { createContext, useContext, useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { toast } from 'sonner';
import type { User } from '@supabase/auth-helpers-nextjs';
import type { AuthState, UserProfile, UserSettings } from '@/lib/types/auth';
import { userQueries } from '@/lib/supabase/user';

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  updateSettings: (updates: Partial<UserSettings>) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    profile: null,
    settings: null,
    loading: true,
    error: null,
  });
  
  const router = useRouter();
  const supabase = createClientComponentClient();
  const isInitialLoad = useRef(true);
  const shouldRedirectAfterLogin = useRef(false);

  const loadUserData = async (user: User) => {
    try {
      // Definir usuário básico imediatamente
      setState(prev => ({ ...prev, user, loading: false }));
  
      // Buscar dados adicionais via API
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.access_token) {
        try {
          const response = await fetch('/api/user', {
            headers: {
              'Authorization': `Bearer ${session.access_token}`,
            },
          });
          
          const result = await response.json();
          
          if (response.ok && !result.error) {
            setState(prev => ({
              ...prev,
              user,
              profile: result.profile,
              settings: result.settings,
              loading: false,
            }));
          } else {
            setState(prev => ({
              ...prev,
              user,
              profile: null,
              settings: null,
              loading: false,
            }));
          }
        } catch (fetchError) {
          setState(prev => ({
            ...prev,
            user,
            profile: null,
            settings: null,
            loading: false,
          }));
        }
      } else {
        setState(prev => ({
          ...prev,
          user,
          profile: null,
          settings: null,
          loading: false,
        }));
      }
  
      // Redirecionar se necessário
      if (shouldRedirectAfterLogin.current) {
        toast.success('Login realizado com sucesso!');
        setTimeout(() => {
          router.push('/painel');
          shouldRedirectAfterLogin.current = false;
        }, 1000);
      }
      
    } catch (error) {
      setState(prev => ({
        ...prev,
        user,
        profile: null,
        settings: null,
        loading: false,
      }));
  
      // Redirecionar mesmo com erro
      if (shouldRedirectAfterLogin.current) {
        toast.success('Login realizado com sucesso!');
        setTimeout(() => {
          router.push('/painel');
          shouldRedirectAfterLogin.current = false;
        }, 1000);
      }
    }
  };

  useEffect(() => {
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        await loadUserData(session.user);
      } else {
        setState(prev => ({
          ...prev,
          user: null,
          profile: null,
          settings: null,
          loading: false,
        }));
      }

      isInitialLoad.current = false;
    };

    getInitialSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          await loadUserData(session.user);
        } else if (event === 'SIGNED_OUT') {
          setState(prev => ({
            ...prev,
            user: null,
            profile: null,
            settings: null,
            loading: false,
          }));
          toast.info('Você foi desconectado');
          router.push('/login');
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [supabase, router]);

  const login = async (email: string, password: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    shouldRedirectAfterLogin.current = true;
    
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        shouldRedirectAfterLogin.current = false;
        throw error;
      }
    } catch (error) {
      shouldRedirectAfterLogin.current = false;
      const message = error instanceof Error ? error.message : 'Erro desconhecido';
      toast.error('Erro ao fazer login', {
        description: message,
      });
      setState(prev => ({ ...prev, loading: false }));
      throw error;
    }
  };

  const signup = async (email: string, password: string, fullName: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (error) throw error;
      
      toast.success('Conta criada com sucesso!', {
        description: 'Verifique seu email para confirmar sua conta.',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro desconhecido';
      toast.error('Erro ao criar conta', {
        description: message,
      });
      setState(prev => ({ ...prev, loading: false }));
      throw error;
    }
  };

  const logout = async () => {
    setState(prev => ({ ...prev, loading: true }));
    
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao fazer logout';
      toast.error('Erro ao sair', {
        description: message,
      });
      setState(prev => ({ ...prev, loading: false }));
    }
  };

  const resetPassword = async (email: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });

      if (error) throw error;
      
      toast.success('Email enviado!', {
        description: 'Verifique sua caixa de entrada para redefinir sua senha.',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao enviar email';
      toast.error('Erro ao recuperar senha', {
        description: message,
      });
      throw error;
    } finally {
      setState(prev => ({ ...prev, loading: false }));
    }
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!state.user?.id) throw new Error('Usuário não autenticado');

    try {
      const updatedProfile = await userQueries.updateUserProfile(state.user.id, updates);
      setState(prev => ({
        ...prev,
        profile: updatedProfile,
      }));
      toast.success('Perfil atualizado com sucesso!');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao atualizar perfil';
      toast.error('Erro ao atualizar perfil', {
        description: message,
      });
      throw error;
    }
  };

  const updateSettings = async (updates: Partial<UserSettings>) => {
    if (!state.user?.id) throw new Error('Usuário não autenticado');

    try {
      const updatedSettings = await userQueries.updateUserSettings(state.user.id, updates);
      setState(prev => ({
        ...prev,
        settings: updatedSettings,
      }));
      toast.success('Configurações atualizadas!');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao atualizar configurações';
      toast.error('Erro ao atualizar configurações', {
        description: message,
      });
      throw error;
    }
  };

  const refreshProfile = async () => {
    if (!state.user?.id) return;
    await loadUserData(state.user);
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        signup,
        logout,
        resetPassword,
        updateProfile,
        updateSettings,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
}