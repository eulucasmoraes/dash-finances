import type { Account, Transaction, Goal } from '@/lib/types/dashboard';

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

export interface DashboardApiResponse {
  totalBalance: number;
  balanceChange: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  incomeChange: number;
  expenseChange: number;
  accounts: Account[];
  recentTransactions: Transaction[];
  activeGoals: Goal[];
}

export interface AccountCreateRequest {
  name: string;
  bank_name: string;
  account_type: 'corrente' | 'poupanca' | 'caixinha';
  balance?: number;
  display_color?: string;
}

export interface TransactionCreateRequest {
  amount: number;
  type: 'receita' | 'despesa' | 'transferencia';
  description: string;
  transaction_date: string;
  account_id?: string;
  category_id?: string;
}

export interface GoalCreateRequest {
  name: string;
  description?: string;
  goal_type: 'purchase' | 'emergency' | 'retirement' | 'custom';
  target_amount: number;
  target_date?: string;
  monthly_contribution?: number;
}