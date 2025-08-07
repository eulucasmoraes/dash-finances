'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/hooks/useAuth';
import { useApi } from '@/lib/hooks/useApi';
import type { DashboardApiResponse } from '@/lib/types/api';

export function useDashboard() {
  const { user, loading: authLoading } = useAuth();
  const { data, loading, error, get } = useApi<DashboardApiResponse>('/api/dashboard');

  const loadDashboardData = useCallback(async () => {
    if (!user?.id) {
      console.log('⚠️ [useDashboard] Sem usuário, não carregando dados');
      return;
    }
    
    // Aguardar um pouco se auth ainda está carregando
    if (authLoading) {
      console.log('⚠️ [useDashboard] Auth ainda carregando, aguardando...');
      return;
    }
    
    console.log('📊 [useDashboard] Carregando dados do dashboard...');
    await get();
  }, [user?.id, authLoading, get]);

  useEffect(() => {
    // Adicionar um pequeno delay para garantir que auth terminou
    const timer = setTimeout(() => {
      loadDashboardData();
    }, 100);
    
    return () => clearTimeout(timer);
  }, [loadDashboardData]);

  const refreshData = useCallback(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  return {
    totalBalance: data?.totalBalance || 0,
    balanceChange: data?.balanceChange || 0,
    monthlyIncome: data?.monthlyIncome || 0,
    monthlyExpenses: data?.monthlyExpenses || 0,
    incomeChange: data?.incomeChange || 0,
    expenseChange: data?.expenseChange || 0,
    accounts: data?.accounts || [],
    recentTransactions: data?.recentTransactions || [],
    activeGoals: data?.activeGoals || [],
    isLoading: loading || authLoading,
    error: error,
    refreshData,
  };
}