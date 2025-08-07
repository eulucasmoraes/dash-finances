'use client';

import { createContext, useContext, useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { toast } from 'sonner';
import type { User } from '@supabase/auth-helpers-nextjs';
import type { AuthState, UserProfile, UserSettings } from '@/lib/types/auth';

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
  const loadingUserData = useRef(false);

  const loadUserData = async (user: User) => {
    console.log('🔍 [loadUserData] Iniciando para user:', user.email);
    
    if (loadingUserData.current) {
      console.log('⚠️ [loadUserData] Já está carregando, pulando...');
      return;
    }
    loadingUserData.current = true;
  
    try {
      console.log('✅ [loadUserData] Definindo user básico');
      setState(prev => ({ ...prev, user, loading: false }));
  
      console.log('🔑 [loadUserData] Buscando session...');
      
      // REDUZIR TIMEOUT PARA 3 SEGUNDOS E MELHORAR ESTRATÉGIA:
      const sessionPromise = supabase.auth.getSession();
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Timeout na session')), 3000) // 3s ao invés de 10s
      );
      
      console.log('⏳ [loadUserData] Session promise criada, aguardando...');
      
      try {
        const { data: { session }, error: sessionError } = await Promise.race([
          sessionPromise,
          timeoutPromise
        ]) as any;
        
        console.log('📋 [loadUserData] Session promise resolvida');
        
        if (sessionError) {
          console.error('❌ [loadUserData] Erro ao buscar session:', sessionError);
          throw sessionError;
        }
        
        console.log('📋 [loadUserData] Session encontrada:', !!session, 'Token:', !!session?.access_token);
        
        if (session?.access_token) {
          try {
            console.log('📡 [loadUserData] Fazendo request para /api/user...');
            const response = await fetch('/api/user', {
              headers: {
                'Authorization': `Bearer ${session.access_token}`,
              },
            });
            
            console.log('📋 [loadUserData] Response status:', response.status);
            
            const result = await response.json();
            console.log('📋 [loadUserData] Response data:', result);
            
            if (response.ok && !result.error) {
              console.log('✅ [loadUserData] Dados recebidos, atualizando estado');
              setState(prev => ({
                ...prev,
                user,
                profile: result.profile,
                settings: result.settings,
                loading: false,
              }));
            } else {
              console.log('⚠️ [loadUserData] Erro na response, usando fallback');
              setState(prev => ({
                ...prev,
                user,
                profile: null,
                settings: null,
                loading: false,
              }));
            }
          } catch (fetchError) {
            console.error('❌ [loadUserData] Erro na requisição:', fetchError);
            setState(prev => ({
              ...prev,
              user,
              profile: null,
              settings: null,
              loading: false,
            }));
          }
        } else {
          console.log('⚠️ [loadUserData] Sem token, usando dados básicos');
          setState(prev => ({
            ...prev,
            user,
            profile: null,
            settings: null,
            loading: false,
          }));
        }
      } catch (sessionError) {
        console.log('⏰ [loadUserData] Timeout na session, tentando estratégia alternativa...');
        
        // ESTRATÉGIA ALTERNATIVA: TENTAR PEGAR TOKEN DOS COOKIES DIRETAMENTE
        try {
          console.log('🔄 [loadUserData] Tentando buscar dados sem session...');
          const response = await fetch('/api/user');
          
          if (response.ok) {
            const result = await response.json();
            console.log('✅ [loadUserData] Dados obtidos via fallback');
            setState(prev => ({
              ...prev,
              user,
              profile: result.profile,
              settings: result.settings,
              loading: false,
            }));
          } else {
            console.log('⚠️ [loadUserData] Fallback falhou, usando dados básicos');
            setState(prev => ({
              ...prev,
              user,
              profile: null,
              settings: null,
              loading: false,
            }));
          }
        } catch (fallbackError) {
          console.log('⚠️ [loadUserData] Fallback também falhou, usando dados básicos');
          setState(prev => ({
            ...prev,
            user,
            profile: null,
            settings: null,
            loading: false,
          }));
        }
      }
  
      if (shouldRedirectAfterLogin.current) {
        console.log('🚀 [loadUserData] Redirecionando após login...');
        toast.success('Login realizado com sucesso!');
        setTimeout(() => {
          router.push('/painel');
          shouldRedirectAfterLogin.current = false;
        }, 1000);
      }
      
    } catch (error) {
      console.error('💥 [loadUserData] Erro geral:', error);
      setState(prev => ({
        ...prev,
        user,
        profile: null,
        settings: null,
        loading: false,
      }));
  
      if (shouldRedirectAfterLogin.current) {
        console.log('🚀 [loadUserData] Redirecionando mesmo com erro...');
        toast.success('Login realizado com sucesso!');
        setTimeout(() => {
          router.push('/painel');
          shouldRedirectAfterLogin.current = false;
        }, 1000);
      }
    } finally {
      loadingUserData.current = false;
      console.log('🏁 [loadUserData] Finalizado');
    }
  };

  useEffect(() => {
    console.log('🚀 [useAuth] Inicializando...');
    
    const getInitialSession = async () => {
      console.log('🔐 [getInitialSession] Verificando sessão inicial...');
      
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('❌ [getInitialSession] Erro:', error);
          throw error;
        }
        
        console.log('📋 [getInitialSession] Session:', !!session, 'User:', !!session?.user);
        
        if (session?.user) {
          console.log('👤 [getInitialSession] Usuário encontrado, carregando dados...');
          await loadUserData(session.user);
        } else {
          console.log('🚫 [getInitialSession] Sem usuário, limpando estado...');
          setState({
            user: null,
            profile: null,
            settings: null,
            loading: false,
            error: null,
          });
        }
      } catch (error) {
        console.error('💥 [getInitialSession] Erro:', error);
        setState({
          user: null,
          profile: null,
          settings: null,
          loading: false,
          error: 'Erro ao verificar autenticação',
        });
      }

      isInitialLoad.current = false;
      console.log('🏁 [getInitialSession] Concluído');
    };

    getInitialSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔄 [onAuthStateChange] Event:', event, 'Session:', !!session);
        
        if (event === 'SIGNED_IN' && session?.user) {
          console.log('✅ [onAuthStateChange] SIGNED_IN detectado');
          await loadUserData(session.user);
        } else if (event === 'SIGNED_OUT') {
          console.log('👋 [onAuthStateChange] SIGNED_OUT detectado');
          setState({
            user: null,
            profile: null,
            settings: null,
            loading: false,
            error: null,
          });
          toast.info('Você foi desconectado');
          router.push('/login');
        } else if (event === 'TOKEN_REFRESHED' && session?.user) {
          console.log('🔄 [onAuthStateChange] TOKEN_REFRESHED detectado');
          await loadUserData(session.user);
        }
      }
    );

    return () => {
      console.log('🧹 [useAuth] Limpando subscription');
      subscription.unsubscribe();
    };
  }, [supabase, router]);

  // Definir todas as funções explicitamente
  const login = async (email: string, password: string): Promise<void> => {
    console.log('🔐 [login] Tentando login com:', email);
    setState(prev => ({ ...prev, loading: true, error: null }));
    shouldRedirectAfterLogin.current = true;
    
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('❌ [login] Erro:', error);
        shouldRedirectAfterLogin.current = false;
        throw error;
      }
      console.log('✅ [login] Sucesso');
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

  const signup = async (email: string, password: string, fullName: string): Promise<void> => {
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

  // Encontre a função logout e substitua por:

const logout = async (): Promise<void> => {
  console.log('👋 [logout] Iniciando logout...');
  setState(prev => ({ ...prev, loading: true }));
  
  try {
    console.log('📡 [logout] Chamando supabase.auth.signOut()...');
    
    // ADICIONAR TIMEOUT NO LOGOUT TAMBÉM:
    const signOutPromise = supabase.auth.signOut();
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Timeout no signOut')), 10000)
    );
    
    console.log('⏳ [logout] SignOut promise criada, aguardando...');
    
    const { error } = await Promise.race([
      signOutPromise,
      timeoutPromise
    ]) as any;
    
    console.log('📋 [logout] SignOut promise resolvida');
    
    if (error) {
      console.error('❌ [logout] Erro no signOut:', error);
      throw error;
    }
    
    console.log('✅ [logout] SignOut bem-sucedido');
    
    console.log('🧹 [logout] Limpando estado...');
    setState({
      user: null,
      profile: null,
      settings: null,
      loading: false,
      error: null,
    });
    
    console.log('🚀 [logout] Redirecionando...');
    router.push('/login');
    
  } catch (error) {
    console.error('💥 [logout] Erro:', error);
    
    if (error instanceof Error && error.message.includes('Timeout')) {
      console.log('⏰ [logout] Timeout detectado, forçando logout local...');
      // Forçar logout local mesmo com timeout
      setState({
        user: null,
        profile: null,
        settings: null,
        loading: false,
        error: null,
      });
      router.push('/login');
      toast.info('Logout realizado (timeout na conexão)');
    } else {
      const message = error instanceof Error ? error.message : 'Erro ao fazer logout';
      toast.error('Erro ao sair', {
        description: message,
      });
      setState(prev => ({ ...prev, loading: false }));
    }
  }
};

  const resetPassword = async (email: string): Promise<void> => {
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

  const updateProfile = async (updates: Partial<UserProfile>): Promise<void> => {
    if (!state.user?.id) throw new Error('Usuário não autenticado');

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.access_token) {
        throw new Error('Sessão expirada');
      }

      const response = await fetch('/api/user', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ profile: updates }),
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Erro ao atualizar perfil');
      }

      setState(prev => ({
        ...prev,
        profile: result.profile,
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

  const updateSettings = async (updates: Partial<UserSettings>): Promise<void> => {
    if (!state.user?.id) throw new Error('Usuário não autenticado');

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.access_token) {
        throw new Error('Sessão expirada');
      }

      const response = await fetch('/api/user', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ settings: updates }),
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Erro ao atualizar configurações');
      }

      setState(prev => ({
        ...prev,
        settings: result.settings,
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

  const refreshProfile = async (): Promise<void> => {
    if (!state.user?.id) return;
    await loadUserData(state.user);
  };

  // Criar o valor do contexto explicitamente
  const contextValue: AuthContextType = {
    user: state.user,
    profile: state.profile,
    settings: state.settings,
    loading: state.loading,
    error: state.error,
    login,
    signup,
    logout,
    resetPassword,
    updateProfile,
    updateSettings,
    refreshProfile,
  };

  return (
    <AuthContext.Provider value={contextValue}>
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