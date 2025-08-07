'use client';

import { useState } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils/currency';
import { ACCOUNT_TYPE_LABELS } from '@/lib/utils/banks';
import type { DeleteAccountDialogProps } from '@/lib/types/accounts';

export function DeleteAccountDialog({
  isOpen,
  onClose,
  account,
  onConfirm,
  isLoading
}: DeleteAccountDialogProps) {
  const [confirmText, setConfirmText] = useState('');
  
  if (!account) return null;

  const hasBalance = account.balance !== 0;
  const expectedText = account.name.toLowerCase();
  const isConfirmValid = confirmText.toLowerCase() === expectedText;

  const handleConfirm = async () => {
    if (!isConfirmValid || !account) return;
    
    try {
      await onConfirm(account.id);
      setConfirmText('');
      onClose();
    } catch (error) {
      // Error handling is done in the parent component
    }
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            <AlertDialogTitle>Excluir conta</AlertDialogTitle>
          </div>
          <AlertDialogDescription asChild>
            <div className="space-y-3">
              <p>
                Você está prestes a excluir a conta{' '}
                <strong>{account.name}</strong> permanentemente.
              </p>
              
              {/* Informações da conta */}
              <div className="p-3 bg-muted rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Banco:</span>
                  <span className="text-sm font-medium">{account.bank_name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Tipo:</span>
                  <Badge variant="secondary" className="text-xs">
                    {ACCOUNT_TYPE_LABELS[account.account_type]}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Saldo:</span>
                  <span className={`text-sm font-medium ${
                    account.balance >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {formatCurrency(account.balance)}
                  </span>
                </div>
              </div>

              {/* Avisos importantes */}
              {hasBalance && (
                <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-orange-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-orange-800">
                      <strong>Atenção:</strong> Esta conta possui saldo. 
                      Certifique-se de transferir os recursos antes de excluir.
                    </div>
                  </div>
                </div>
              )}

              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-red-800">
                    <strong>Esta ação não pode ser desfeita.</strong> Todas as 
                    informações da conta serão perdidas permanentemente.
                  </div>
                </div>
              </div>

              {/* Campo de confirmação */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Para confirmar, digite o nome da conta:
                </label>
                <input
                  type="text"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder={account.name}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  disabled={isLoading}
                />
                <p className="text-xs text-muted-foreground">
                  Digite: <span className="font-medium">{account.name}</span>
                </p>
              </div>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={!isConfirmValid || isLoading}
            className="bg-destructive hover:bg-destructive/90"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Excluindo...
              </>
            ) : (
              'Excluir conta'
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}