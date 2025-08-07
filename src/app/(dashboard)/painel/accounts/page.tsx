'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AccountsList } from '@/components/accounts/AccountsList';
import { QuickAddAccountModal } from '@/components/accounts/QuickAddAccountModal';
import { DeleteAccountDialog } from '@/components/accounts/DeleteAccountDialog';
import { useAccounts } from '@/lib/hooks/useAccounts';
import type { Account, AccountSort, AccountFilters } from '@/lib/types/accounts';

export default function AccountsPage() {
  const router = useRouter();
  const [sort, setSort] = useState<AccountSort>({ sortBy: 'created_at', order: 'desc' });
  const [filters, setFilters] = useState<AccountFilters>({});
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [deleteAccount, setDeleteAccount] = useState<Account | null>(null);
  
  const { 
    accounts, 
    isLoading, 
    deleteAccount: handleDeleteAccount,
    deleteLoading,
    toggleAccountStatus,
    updateLoading
  } = useAccounts({ filters });

  // Aplicar ordenação
  const sortedAccounts = [...accounts].sort((a, b) => {
    const { sortBy, order } = sort;
    let aValue: any = a[sortBy];
    let bValue: any = b[sortBy];

    // Tratamento especial para datas
    if (sortBy === 'created_at') {
      aValue = new Date(aValue).getTime();
      bValue = new Date(bValue).getTime();
    }

    // Tratamento para strings
    if (typeof aValue === 'string') {
      aValue = aValue.toLowerCase();
      bValue = bValue.toLowerCase();
    }

    if (aValue < bValue) return order === 'asc' ? -1 : 1;
    if (aValue > bValue) return order === 'asc' ? 1 : -1;
    return 0;
  });

  const handleEdit = (account: Account) => {
    router.push(`/painel/accounts/${account.id}/edit`);
  };

  const handleView = (account: Account) => {
    router.push(`/painel/accounts/${account.id}`);
  };

  const handleDelete = (accountId: string) => {
    const account = accounts.find(acc => acc.id === accountId);
    if (account) {
      setDeleteAccount(account);
    }
  };

  const confirmDelete = async (accountId: string) => {
    await handleDeleteAccount(accountId);
    setDeleteAccount(null);
  };

  const handleToggleStatus = async (accountId: string, isActive: boolean) => {
    try {
      await toggleAccountStatus(accountId, isActive);
    } catch (error) {
      // Error handling is done in the hook
    }
  };

  const handleAddAccount = () => {
    setShowQuickAdd(true);
  };

  const handleQuickAddSuccess = () => {
    // A lista será atualizada automaticamente via SWR
    setShowQuickAdd(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Contas</h1>
          <p className="text-muted-foreground">
            Gerencie suas contas bancárias e caixinhas
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            onClick={() => router.push('/painel/accounts/new')}
            variant="outline"
            size="sm"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nova conta
          </Button>
          
          <Button 
            onClick={handleAddAccount}
            size="sm"
          >
            <Plus className="mr-2 h-4 w-4" />
            Adicionar rápido
          </Button>
        </div>
      </div>

      {/* Lista de contas */}
      <AccountsList
        accounts={sortedAccounts}
        isLoading={isLoading}
        onSort={setSort}
        sort={sort}
        onFilter={setFilters}
        filters={filters}
        onAccountEdit={handleEdit}
        onAccountDelete={handleDelete}
        onAccountView={handleView}
        onAccountToggleStatus={handleToggleStatus}
        onAddAccount={handleAddAccount}
      />

      {/* Modal de adição rápida */}
      <QuickAddAccountModal
        isOpen={showQuickAdd}
        onClose={() => setShowQuickAdd(false)}
        onSuccess={handleQuickAddSuccess}
      />

      {/* Dialog de confirmação de exclusão */}
      <DeleteAccountDialog
        isOpen={!!deleteAccount}
        onClose={() => setDeleteAccount(null)}
        account={deleteAccount}
        onConfirm={confirmDelete}
        isLoading={deleteLoading}
      />
    </div>
  );
}