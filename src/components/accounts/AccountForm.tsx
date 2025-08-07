'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Loader2, CreditCard, PiggyBank, Coins } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils/currency';
import { accountFormSchema } from '@/lib/validations/accounts';
import { ACCOUNT_TYPE_LABELS, ACCOUNT_TYPE_COLORS } from '@/lib/utils/banks';
import { BankSelector } from './BankSelector';
import { ColorPicker } from './ColorPicker';
import { AccountCard } from './AccountCard';
import type { AccountFormProps, AccountFormData } from '@/lib/types/accounts';

const ACCOUNT_ICONS = {
  corrente: CreditCard,
  poupanca: PiggyBank,
  caixinha: Coins,
};

export function AccountForm({ 
  mode, 
  initialData, 
  onSubmit, 
  onCancel, 
  isLoading 
}: AccountFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid },
    reset
  } = useForm<AccountFormData>({
    resolver: zodResolver(accountFormSchema),
    defaultValues: {
      name: initialData?.name || '',
      bank_name: initialData?.bank_name || '',
      account_type: initialData?.account_type || 'corrente',
      balance: initialData?.balance ? initialData.balance.toString() : '', // DEIXAR VAZIO se não for edição
      yield_rate: initialData?.yield_rate?.toString() || '',
      display_color: initialData?.display_color || ACCOUNT_TYPE_COLORS.corrente,
    },
    mode: 'onChange'
  });

  const watchedFields = watch();
  const isEditMode = mode === 'edit';
  const showYieldRate = watchedFields.account_type === 'caixinha';

  // Atualizar cor padrão quando mudar tipo de conta
  useEffect(() => {
    if (!isEditMode && watchedFields.account_type) {
      setValue('display_color', ACCOUNT_TYPE_COLORS[watchedFields.account_type]);
    }
  }, [watchedFields.account_type, isEditMode, setValue]);

  // Reset form when initialData changes (for edit mode)
  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name || '',
        bank_name: initialData.bank_name || '',
        account_type: initialData.account_type || 'corrente',
        balance: initialData.balance?.toString() || '0', // GARANTIR que seja "0"
        yield_rate: initialData.yield_rate?.toString() || '',
        display_color: initialData.display_color || ACCOUNT_TYPE_COLORS.corrente,
      });
    }
  }, [initialData, reset]);

  const handleFormSubmit = async (data: AccountFormData) => {
    try {
      await onSubmit(data);
    } catch (error) {
      // Error handling is done in the parent component
      console.error('Error submitting form:', error);
    }
  };

  // Gerar preview da conta
  const previewAccount = {
    id: 'preview',
    user_id: 'preview',
    name: watchedFields.name || 'Nome da conta',
    bank_name: watchedFields.bank_name || 'Banco',
    account_type: watchedFields.account_type,
    balance: watchedFields.balance ? parseFloat(watchedFields.balance.replace(/[R$\s.]/g, '').replace(',', '.')) || 0 : 0,
    yield_rate: watchedFields.yield_rate ? parseFloat(watchedFields.yield_rate.replace(/[%\s]/g, '').replace(',', '.')) : undefined,
    is_active: true,
    display_color: watchedFields.display_color,
    created_at: new Date().toISOString(),
  };

  return (
    <div className="space-y-6">
      {/* Preview da conta (desktop) */}
      <div className="hidden md:block">
        <h3 className="text-lg font-semibold mb-3">Preview</h3>
        <div className="max-w-sm">
          <AccountCard account={previewAccount} />
        </div>
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        {/* Informações básicas */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {isEditMode ? 'Editar Conta' : 'Nova Conta'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Nome da conta */}
            <div className="space-y-2">
              <Label htmlFor="name">Nome da conta</Label>
              <Input
                id="name"
                placeholder="Ex: Conta corrente principal"
                {...register('name')}
                className={cn(errors.name && "border-red-500")}
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            {/* Banco */}
            <BankSelector
              value={watchedFields.bank_name}
              onChange={(value) => setValue('bank_name', value)}
              error={errors.bank_name?.message}
            />

            {/* Tipo de conta */}
            <div className="space-y-3">
              <Label>Tipo de conta</Label>
              <RadioGroup
                value={watchedFields.account_type}
                onValueChange={(value: any) => setValue('account_type', value)}
                className="grid grid-cols-1 sm:grid-cols-3 gap-3"
              >
                {(['corrente', 'poupanca', 'caixinha'] as const).map((type) => {
                  const Icon = ACCOUNT_ICONS[type];
                  return (
                    <div key={type}>
                      <RadioGroupItem value={type} id={type} className="sr-only" />
                      <Label
                        htmlFor={type}
                        className={cn(
                          "flex flex-col items-center gap-2 p-4 rounded-lg border-2 cursor-pointer transition-all",
                          "hover:border-primary/50",
                          watchedFields.account_type === type 
                            ? "border-primary bg-primary/5" 
                            : "border-muted"
                        )}
                      >
                        <Icon className="w-6 h-6" />
                        <span className="text-sm font-medium">
                          {ACCOUNT_TYPE_LABELS[type]}
                        </span>
                      </Label>
                    </div>
                  );
                })}
              </RadioGroup>
              {errors.account_type && (
                <p className="text-sm text-red-500">{errors.account_type.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Configurações financeiras */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Configurações Financeiras</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Saldo inicial */}
            <div className="space-y-2">
              <Label htmlFor="balance">
                {isEditMode ? 'Saldo atual' : 'Saldo inicial (opcional)'}
              </Label>
              <Input
                id="balance"
                placeholder="Informe o saldo inicial"
                {...register('balance')}
                className={cn(errors.balance && "border-red-500")}
              />
              {errors.balance && (
                <p className="text-sm text-red-500">{errors.balance.message}</p>
              )}
              <p className="text-xs text-muted-foreground">
              Para saldo zerado, coloque o número 0.
              </p>
            </div>

            {/* Taxa de rendimento (apenas para caixinhas) */}
            {showYieldRate && (
              <div className="space-y-2">
                <Label htmlFor="yield_rate">Taxa de rendimento anual</Label>
                <Input
                  id="yield_rate"
                  placeholder="Ex: 12,5%"
                  {...register('yield_rate')}
                  className={cn(errors.yield_rate && "border-red-500")}
                />
                {errors.yield_rate && (
                  <p className="text-sm text-red-500">{errors.yield_rate.message}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  Informe a taxa de rendimento anual esperada para esta caixinha
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Personalização */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Personalização</CardTitle>
          </CardHeader>
          <CardContent>
            <ColorPicker
              value={watchedFields.display_color}
              onChange={(value) => setValue('display_color', value)}
            />
          </CardContent>
        </Card>

        {/* Preview mobile */}
        <div className="md:hidden">
          <h3 className="text-lg font-semibold mb-3">Preview</h3>
          <AccountCard account={previewAccount} />
        </div>

        {/* Botões de ação */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          <Button
            type="submit"
            disabled={!isValid || isLoading}
            className="flex-1 sm:flex-none sm:min-w-32"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isEditMode ? 'Salvando...' : 'Criando...'}
              </>
            ) : (
              isEditMode ? 'Salvar alterações' : 'Criar conta'
            )}
          </Button>
          
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
              className="flex-1 sm:flex-none sm:min-w-32"
            >
              Cancelar
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}