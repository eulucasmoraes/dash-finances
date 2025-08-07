'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AccountForm } from './AccountForm';
import { useAccounts } from '@/lib/hooks/useAccounts';
import type { QuickAddAccountModalProps, AccountFormData } from '@/lib/types/accounts';

export function QuickAddAccountModal({
  isOpen,
  onClose,
  onSuccess
}: QuickAddAccountModalProps) {
  const { createAccount, createLoading } = useAccounts();

  const handleSubmit = async (data: AccountFormData) => {
    try {
      const newAccount = await createAccount({
        name: data.name,
        bank_name: data.bank_name,
        account_type: data.account_type,
        balance: data.balance,
        yield_rate: data.yield_rate,
        display_color: data.display_color,
      });

      onSuccess?.(newAccount);
      onClose();
    } catch (error) {
      // Error handling is done in the useAccounts hook
      throw error;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <DialogTitle className="text-xl">Adicionar Nova Conta</DialogTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-6 w-6 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>
        
        <div className="px-1">
          <AccountForm
            mode="create"
            onSubmit={handleSubmit}
            onCancel={onClose}
            isLoading={createLoading}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}