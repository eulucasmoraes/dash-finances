import { NextRequest } from 'next/server';
import { verifyAuth, createApiResponse, createApiError } from '@/lib/api/auth-middleware';
import { createServiceRoleClient } from '@/lib/supabase/server';
import type { DashboardApiResponse } from '@/lib/types/api';

export async function GET(request: NextRequest) {
  // Verificar autenticação
  const { user, error: authError } = await verifyAuth(request);
  if (authError || !user) {
    return createApiError('Não autenticado', 401);
  }

  try {
    const supabase = createServiceRoleClient();
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;

    // ... resto do código mantém igual
    
    // Buscar dados em paralelo
    const [accountsResult, transactionsResult, currentMonthResult, previousMonthResult, goalsResult] = 
      await Promise.all([
        supabase.rpc('get_user_accounts', { user_uuid: user.id }),
        supabase.rpc('get_recent_transactions', { user_uuid: user.id, limit_count: 8 }),
        supabase.rpc('get_monthly_transactions', { 
          user_uuid: user.id, 
          target_year: currentYear, 
          target_month: currentMonth 
        }),
        supabase.rpc('get_monthly_transactions', { 
          user_uuid: user.id, 
          target_year: currentMonth === 1 ? currentYear - 1 : currentYear, 
          target_month: currentMonth === 1 ? 12 : currentMonth - 1 
        }),
        supabase.rpc('get_user_goals', { user_uuid: user.id }),
      ]);

    // Verificar erros
    if (accountsResult.error) throw new Error(accountsResult.error.message);
    if (transactionsResult.error) throw new Error(transactionsResult.error.message);
    if (currentMonthResult.error) throw new Error(currentMonthResult.error.message);
    if (previousMonthResult.error) throw new Error(previousMonthResult.error.message);
    if (goalsResult.error) throw new Error(goalsResult.error.message);

    // Calcular métricas
    const accounts = accountsResult.data || [];
    const recentTransactions = transactionsResult.data || [];
    const currentMonthTransactions = currentMonthResult.data || [];
    const previousMonthTransactions = previousMonthResult.data || [];
    const activeGoals = goalsResult.data || [];

    const totalBalance = accounts.reduce((sum: number, account: any) => 
      sum + Number(account.balance), 0
    );

    const currentIncome = currentMonthTransactions
      .filter((t: any) => t.type === 'receita')
      .reduce((sum: number, t: any) => sum + Number(t.amount), 0);

    const currentExpenses = currentMonthTransactions
      .filter((t: any) => t.type === 'despesa')
      .reduce((sum: number, t: any) => sum + Number(t.amount), 0);

    const previousIncome = previousMonthTransactions
      .filter((t: any) => t.type === 'receita')
      .reduce((sum: number, t: any) => sum + Number(t.amount), 0);

    const previousExpenses = previousMonthTransactions
      .filter((t: any) => t.type === 'despesa')
      .reduce((sum: number, t: any) => sum + Number(t.amount), 0);

    const incomeChange = previousIncome === 0 ? 0 : 
      ((currentIncome - previousIncome) / previousIncome) * 100;
    
    const expenseChange = previousExpenses === 0 ? 0 : 
      ((currentExpenses - previousExpenses) / previousExpenses) * 100;

    const balanceChange = incomeChange - expenseChange;

    const dashboardData: DashboardApiResponse = {
      totalBalance,
      balanceChange,
      monthlyIncome: currentIncome,
      monthlyExpenses: currentExpenses,
      incomeChange,
      expenseChange,
      accounts,
      recentTransactions,
      activeGoals,
    };

    return createApiResponse(dashboardData);
  } catch (error) {
    console.error('Erro na API dashboard:', error);
    return createApiError(
      error instanceof Error ? error.message : 'Erro interno do servidor', 
      500
    );
  }
}