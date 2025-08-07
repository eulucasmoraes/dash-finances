import { z } from 'zod';

export const accountTypeEnum = z.enum(['corrente', 'poupanca', 'caixinha']);
export type AccountType = z.infer<typeof accountTypeEnum>;

export const createAccountSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(50, 'Nome muito longo'),
  bank_name: z.string().min(1, 'Selecione um banco'),
  account_type: accountTypeEnum,
  balance: z.number().min(0, 'Saldo não pode ser negativo').default(0),
  yield_rate: z.number().min(0, 'Taxa não pode ser negativa').max(100, 'Taxa não pode ser maior que 100%').optional(),
  display_color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Cor inválida').default('#3B82F6'),
}).refine((data) => {
  // Se for caixinha, yield_rate é obrigatório
  if (data.account_type === 'caixinha' && !data.yield_rate) {
    return false;
  }
  return true;
}, {
  message: 'Taxa de rendimento é obrigatória para caixinhas',
  path: ['yield_rate']
});

export const updateAccountSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(50, 'Nome muito longo').optional(),
  bank_name: z.string().min(1, 'Selecione um banco').optional(),
  account_type: accountTypeEnum.optional(),
  balance: z.number().min(0, 'Saldo não pode ser negativo').optional(),
  yield_rate: z.number().min(0, 'Taxa não pode ser negativa').max(100, 'Taxa não pode ser maior que 100%').optional(),
  display_color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Cor inválida').optional(),
  is_active: z.boolean().optional(),
}).refine((data) => {
  // Se account_type for caixinha, yield_rate deve estar presente
  if (data.account_type === 'caixinha' && data.yield_rate === undefined) {
    return false;
  }
  return true;
}, {
  message: 'Taxa de rendimento é obrigatória para caixinhas',
  path: ['yield_rate']
});

export type CreateAccountData = z.infer<typeof createAccountSchema>;
export type UpdateAccountData = z.infer<typeof updateAccountSchema>;

// Schema para o formulário (frontend)
export const accountFormSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(50, 'Nome muito longo'),
  bank_name: z.string().min(1, 'Selecione um banco'),
  account_type: accountTypeEnum,
  balance: z.string().transform((val) => {
    // Remove formatação brasileira e converte para número
    const cleaned = val.replace(/[R$\s.]/g, '').replace(',', '.');
    return parseFloat(cleaned) || 0;
  }).pipe(z.number().min(0, 'Saldo não pode ser negativo')), // PERMITIR 0
  yield_rate: z.string().optional().transform((val) => {
    if (!val || val === '') return undefined;
    const cleaned = val.replace(/[%\s]/g, '').replace(',', '.');
    return parseFloat(cleaned) || undefined;
  }).pipe(z.number().min(0, 'Taxa não pode ser negativa').max(100, 'Taxa não pode ser maior que 100%').optional()),
  display_color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Cor inválida').default('#3B82F6'),
}).refine((data) => {
  // Se for caixinha, yield_rate é obrigatório
  if (data.account_type === 'caixinha' && !data.yield_rate) {
    return false;
  }
  return true;
}, {
  message: 'Taxa de rendimento é obrigatória para caixinhas',
  path: ['yield_rate']
});

export type AccountFormData = z.infer<typeof accountFormSchema>;

// Validação para filtros
export const accountFiltersSchema = z.object({
  search: z.string().optional(),
  account_type: z.array(accountTypeEnum).optional(),
  bank_name: z.array(z.string()).optional(),
  is_active: z.boolean().optional(),
});

export type AccountFilters = z.infer<typeof accountFiltersSchema>;

// Tipos para resposta da API
export interface Account {
  id: string;
  user_id: string;
  name: string;
  bank_name: string;
  account_type: AccountType;
  balance: number;
  yield_rate?: number;
  is_active: boolean;
  display_color: string;
  created_at: string;
  updated_at?: string;
}