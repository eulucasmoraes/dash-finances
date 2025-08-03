import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import type { Account, Transaction, Goal } from '@/lib/types/dashboard';

const supabase = createClientComponentClient();

export const dashboardQueries = {
  async getAccounts(userId: string): Promise<Account[]> {
    const { data, error } = await supabase
      .rpc('get_user_accounts', { user_uuid: userId });

    if (error) throw new Error(error.message);
    return data || [];
  },

  async getRecentTransactions(userId: string, limit = 10): Promise<Transaction[]> {
    const { data, error } = await supabase
      .rpc('get_recent_transactions', { 
        user_uuid: userId, 
        limit_count: limit 
      });

    if (error) throw new Error(error.message);
    return data || [];
  },

  async getMonthlyTransactions(userId: string, year: number, month: number): Promise<Transaction[]> {
    const { data, error } = await supabase
      .rpc('get_monthly_transactions', { 
        user_uuid: userId,
        target_year: year,
        target_month: month
      });

    if (error) throw new Error(error.message);
    return data || [];
  },

  async getPreviousMonthTransactions(userId: string, year: number, month: number): Promise<Transaction[]> {
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;
    
    return this.getMonthlyTransactions(userId, prevYear, prevMonth);
  },

  async getActiveGoals(userId: string): Promise<Goal[]> {
    const { data, error } = await supabase
      .rpc('get_user_goals', { user_uuid: userId });

    if (error) throw new Error(error.message);
    return data || [];
  },

  calculateMonthlyFlow(transactions: Transaction[]) {
    const income = transactions
      .filter(t => t.type === 'receita')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const expenses = transactions
      .filter(t => t.type === 'despesa')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    return { income, expenses };
  },

  calculateTotalBalance(accounts: Account[]): number {
    return accounts.reduce((sum, account) => sum + Number(account.balance), 0);
  },

  calculateChange(current: number, previous: number): number {
    if (previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  },
};