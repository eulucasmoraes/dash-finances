export interface Account {
  id: string;
  user_id: string;
  name: string;
  bank_name: string;
  account_type: 'corrente' | 'poupanca' | 'caixinha';
  balance: number;
  credit_limit?: number;
  yield_rate?: number;
  yield_type?: 'daily' | 'monthly' | 'yearly';
  last_yield_calculation?: string;
  is_active: boolean;
  display_color: string;
  display_order: number;
  metadata?: any;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  account_id?: string;
  card_id?: string;
  category_id?: string;
  amount: number;
  type: 'receita' | 'despesa' | 'transferencia';
  description: string;
  transaction_date: string;
  destination_account_id?: string;
  external_id?: string;
  confidence_score?: number;
  is_recurring: boolean;
  recurring_rule?: any;
  tags?: string[];
  notes?: string;
  attachment_url?: string;
  created_by: string;
  is_deleted: boolean;
  deleted_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  goal_type: 'purchase' | 'emergency' | 'retirement' | 'custom';
  target_amount: number;
  current_amount: number;
  monthly_contribution: number;
  target_date?: string;
  priority_level: number;
  auto_contribution: boolean;
  reminder_frequency?: 'weekly' | 'monthly' | 'quarterly';
  status: 'active' | 'completed' | 'paused' | 'cancelled';
  completed_at?: string;
  icon?: string;
  color: string;
  metadata?: any;
  created_at: string;
  updated_at: string;
}

export interface DashboardData {
  totalBalance: number;
  balanceChange: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  incomeChange: number;
  expenseChange: number;
  accounts: Account[];
  recentTransactions: Transaction[];
  activeGoals: Goal[];
  isLoading: boolean;
  error: string | null;
}

export interface MonthlyFlowData {
  income: number;
  expenses: number;
  incomeChange: number;
  expenseChange: number;
  balance: number;
}

export interface QuickActionType {
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  action: () => void;
  color: 'blue' | 'green' | 'purple' | 'orange';
}