'use client';

import { useState, useCallback, useEffect } from 'react';
import { useAuth } from './useAuth';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { toast } from 'sonner';
import type { 
  Account, 
  CreateAccountData, 
  UpdateAccountData, 
  AccountFilters 
} from '@/lib/types/accounts';

interface UseAccountsOptions {
  filters?: AccountFilters;
}

export function useAccounts(options: UseAccountsOptions = {}) {
  const { user } = useAuth();
  const supabase = createClientComponentClient();
  
  // Estados locais
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [createLoading, setCreateLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Debug logs
  console.log('🔍 [useAccounts] Hook state:', {
    accountsLength: accounts.length,
    isLoading,
    error: error?.message,
    user: !!user,
    refreshTrigger
  });

  // Helper para fazer requisições autenticadas
  const makeAuthenticatedRequest = useCallback(async (url: string, options: RequestInit = {}) => {
    if (!user) {
      throw new Error('Usuário não autenticado');
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.access_token) {
        throw new Error('Sessão expirada');
      }

      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
          ...options.headers,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erro na requisição');
      }

      return result;
    } catch (error) {
      console.error('Erro na requisição autenticada:', error);
      throw error;
    }
  }, [user, supabase]);

  // Função para buscar contas
  const fetchAccounts = useCallback(async () => {
    if (!user) {
      console.log('⚠️ [useAccounts] No user, skipping fetch');
      setIsLoading(false);
      return;
    }

    console.log('🔍 [useAccounts] Fetching accounts...');
    setIsLoading(true);
    setError(null);

    try {
      console.log('🔑 [useAccounts] Getting session...');
      
      // Tentar com timeout de 3 segundos
      const sessionPromise = supabase.auth.getSession();
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Session timeout')), 3000)
      );
      
      const { data: { session } } = await Promise.race([
        sessionPromise,
        timeoutPromise
      ]) as any;
      
      console.log('🔑 [useAccounts] Session obtained:', !!session, 'Token:', !!session?.access_token);
      
      if (!session?.access_token) {
        throw new Error('Sessão expirada ou não encontrada');
      }

      console.log('📡 [useAccounts] Making GET request to /api/accounts');
      const response = await fetch('/api/accounts', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      console.log('📋 [useAccounts] Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.log('❌ [useAccounts] Response error:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      console.log('📋 [useAccounts] Response data:', result);
      console.log('📋 [useAccounts] Result type:', typeof result);
      console.log('📋 [useAccounts] Result is array:', Array.isArray(result));

      // Se result já é um array, usar diretamente. Senão, pegar .data
      const accountsData = Array.isArray(result) ? result : (result?.data || []);
      
      console.log('📋 [useAccounts] Final accountsData:', accountsData);
      console.log('📋 [useAccounts] AccountsData length:', accountsData?.length);
      
      console.log('✅ [useAccounts] Accounts fetched successfully:', accountsData.length);
      setAccounts(accountsData);
      setError(null);
    } catch (error) {
      console.error('❌ [useAccounts] Fetch error:', error);
      
      if (error instanceof Error && error.message === 'Session timeout') {
        console.log('⏰ [useAccounts] Session timeout, trying without token...');
        
        // Fallback: tentar sem token (usando cookies)
        try {
          console.log('🔄 [useAccounts] Trying request without Authorization header...');
          const response = await fetch('/api/accounts');
          console.log('📋 [useAccounts] Fallback response status:', response.status);
          
          if (response.ok) {
            const result = await response.json();
            const accountsData = Array.isArray(result) ? result : (result?.data || []);
            console.log('✅ [useAccounts] Fallback success:', accountsData.length);
            setAccounts(accountsData);
            setError(null);
            return;
          }
        } catch (fallbackError) {
          console.error('❌ [useAccounts] Fallback also failed:', fallbackError);
        }
      }
      
      const message = error instanceof Error ? error.message : 'Erro inesperado';
      setError(new Error(message));
      setAccounts([]);
    } finally {
      setIsLoading(false);
    }
  }, [user, supabase]);

  // Função de refresh manual
  const refreshAccounts = useCallback(async () => {
    console.log('🔄 [useAccounts] Manual refresh triggered');
    setRefreshTrigger(prev => prev + 1);
  }, []);

  // Buscar contas quando user mudar ou refreshTrigger mudar
  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts, refreshTrigger]);

  // Aplicar filtros localmente
  const filteredAccounts = accounts.filter(account => {
    const { filters } = options;
    if (!filters) return true;

    // Filtro por busca (nome ou banco)
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesName = account.name.toLowerCase().includes(searchLower);
      const matchesBank = account.bank_name.toLowerCase().includes(searchLower);
      if (!matchesName && !matchesBank) return false;
    }

    // Filtro por tipo de conta
    if (filters.account_type && filters.account_type.length > 0) {
      if (!filters.account_type.includes(account.account_type)) return false;
    }

    // Filtro por banco
    if (filters.bank_name && filters.bank_name.length > 0) {
      if (!filters.bank_name.includes(account.bank_name)) return false;
    }

    // Filtro por status ativo
    if (filters.is_active !== undefined) {
      if (account.is_active !== filters.is_active) return false;
    }

    return true;
  });

  // Estatísticas das contas
  const stats = {
    total: accounts.length,
    active: accounts.filter(acc => acc.is_active).length,
    totalBalance: accounts.reduce((sum, acc) => sum + acc.balance, 0),
    byType: {
      corrente: accounts.filter(acc => acc.account_type === 'corrente').length,
      poupanca: accounts.filter(acc => acc.account_type === 'poupanca').length,
      caixinha: accounts.filter(acc => acc.account_type === 'caixinha').length,
    }
  };

  // Criar nova conta
  const createAccount = useCallback(async (data: CreateAccountData) => {
    setCreateLoading(true);
    try {
      console.log('🚀 [useAccounts] Creating account...', data);
      const result = await makeAuthenticatedRequest('/api/accounts', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      console.log('✅ [useAccounts] Account created successfully:', result);
      toast.success('Conta criada com sucesso!');
      
      // Atualizar a lista de contas
      console.log('🔄 [useAccounts] Refreshing after create...');
      await refreshAccounts();
      
      return result.data;
    } catch (error) {
      console.error('❌ [useAccounts] Error creating account:', error);
      const message = error instanceof Error ? error.message : 'Erro inesperado';
      toast.error(message);
      throw error;
    } finally {
      setCreateLoading(false);
    }
  }, [makeAuthenticatedRequest, refreshAccounts]);

  // Buscar conta específica
  const getAccount = useCallback(async (accountId: string): Promise<Account> => {
    try {
      console.log('🔍 [useAccounts] Getting specific account:', accountId);
      
      // Primeiro tentar pegar da lista em memória (mais rápido)
      const accountFromMemory = accounts.find(acc => acc.id === accountId);
      if (accountFromMemory) {
        console.log('✅ [useAccounts] Account found in memory');
        return accountFromMemory;
      }
      
      console.log('🔍 [useAccounts] Account not in memory, fetching from API...');
      const result = await makeAuthenticatedRequest(`/api/accounts/${accountId}`);
      console.log('✅ [useAccounts] Account fetched from API:', result);
      
      // Verificar formato da resposta
      const accountData = Array.isArray(result) ? result[0] : (result?.data || result);
      
      if (!accountData) {
        throw new Error('Conta não encontrada');
      }
      
      return accountData;
    } catch (error) {
      console.error('❌ [useAccounts] Error getting account:', error);
      const message = error instanceof Error ? error.message : 'Erro inesperado';
      throw error; // Re-throw para que a página possa tratar
    }
  }, [makeAuthenticatedRequest, accounts]);

  // Atualizar conta
  const updateAccount = useCallback(async (accountId: string, data: UpdateAccountData) => {
    setUpdateLoading(true);
    try {
      const result = await makeAuthenticatedRequest(`/api/accounts/${accountId}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });

      toast.success('Conta atualizada com sucesso!');
      
      // Atualizar a lista de contas
      await refreshAccounts();
      
      return result.data;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro inesperado';
      toast.error(message);
      throw error;
    } finally {
      setUpdateLoading(false);
    }
  }, [makeAuthenticatedRequest, refreshAccounts]);

  // Deletar conta
  const deleteAccount = useCallback(async (accountId: string) => {
    setDeleteLoading(true);
    try {
      await makeAuthenticatedRequest(`/api/accounts/${accountId}`, {
        method: 'DELETE',
      });

      toast.success('Conta excluída com sucesso!');
      
      // Atualizar a lista de contas
      await refreshAccounts();
      
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro inesperado';
      toast.error(message);
      throw error;
    } finally {
      setDeleteLoading(false);
    }
  }, [makeAuthenticatedRequest, refreshAccounts]);

  // Alternar status ativo/inativo
  const toggleAccountStatus = useCallback(async (accountId: string, isActive: boolean) => {
    return updateAccount(accountId, { is_active: isActive });
  }, [updateAccount]);

  return {
    // Dados
    accounts: filteredAccounts,
    allAccounts: accounts,
    stats,
    
    // Estados
    isLoading,
    error,
    createLoading,
    updateLoading,
    deleteLoading,
    
    // Ações
    createAccount,
    getAccount,
    updateAccount,
    deleteAccount,
    toggleAccountStatus,
    refresh: refreshAccounts,
  };
}