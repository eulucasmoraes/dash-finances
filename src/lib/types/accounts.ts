import { z } from 'zod';

// Re-export dos schemas de validação
export { 
  accountTypeEnum,
  createAccountSchema,
  updateAccountSchema,
  accountFormSchema,
  accountFiltersSchema,
} from '@/lib/validations/accounts';

export type {
  AccountType,
  CreateAccountData,
  UpdateAccountData,
  AccountFormData,
  AccountFilters,
} from '@/lib/validations/accounts';

// Interface principal da conta
export interface Account {
  id: string;
  user_id: string;
  name: string;
  bank_name: string;
  account_type: 'corrente' | 'poupanca' | 'caixinha';
  balance: number;
  yield_rate?: number;
  is_active: boolean;
  display_color: string;
  created_at: string;
  updated_at?: string;
}

// Tipos para ordenação
export type AccountSortBy = 'name' | 'balance' | 'bank_name' | 'created_at';
export type SortOrder = 'asc' | 'desc';

export interface AccountSort {
  sortBy: AccountSortBy;
  order: SortOrder;
}

// Tipos para estatísticas
export interface AccountStats {
  total: number;
  active: number;
  totalBalance: number;
  byType: {
    corrente: number;
    poupanca: number;
    caixinha: number;
  };
}

// Tipos para props dos componentes
export interface AccountCardProps {
  account: Account;
  onEdit?: (account: Account) => void;
  onDelete?: (accountId: string) => void;
  onViewDetails?: (account: Account) => void;
  onToggleStatus?: (accountId: string, isActive: boolean) => void;
  className?: string;
}

export interface AccountFormProps {
  mode: 'create' | 'edit';
  initialData?: Partial<Account>;
  onSubmit: (data: AccountFormData) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
}

export interface AccountsListProps {
  accounts: Account[];
  isLoading?: boolean;
  onSort?: (sort: AccountSort) => void;
  sort?: AccountSort;
  className?: string;
}

export interface BankSelectorProps {
  value?: string;
  onChange: (bankName: string) => void;
  error?: string;
  placeholder?: string;
}

export interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  colors?: string[];
}

// Tipos para modais
export interface QuickAddAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (account: Account) => void;
}

export interface DeleteAccountDialogProps {
  isOpen: boolean;
  onClose: () => void;
  account?: Account;
  onConfirm: (accountId: string) => Promise<void>;
  isLoading?: boolean;
}

// Tipos para ações rápidas
export interface QuickAction {
  id: string;
  label: string;
  icon: string;
  action: () => void;
  disabled?: boolean;
}

// Tipos para API responses
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  error: string;
  code?: string;
}

// Tipos para hooks
export interface UseAccountsReturn {
  accounts: Account[];
  allAccounts: Account[];
  stats: AccountStats;
  isLoading: boolean;
  error: Error | null;
  createLoading: boolean;
  updateLoading: boolean;
  deleteLoading: boolean;
  createAccount: (data: CreateAccountData) => Promise<Account>;
  getAccount: (accountId: string) => Promise<Account>;
  updateAccount: (accountId: string, data: UpdateAccountData) => Promise<Account>;
  deleteAccount: (accountId: string) => Promise<boolean>;
  toggleAccountStatus: (accountId: string, isActive: boolean) => Promise<Account>;
  refresh: () => Promise<void>;
}