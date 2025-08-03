'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowUpRight, ArrowDownRight, ArrowRightLeft, ExternalLink } from 'lucide-react';
import { formatCurrency } from '@/lib/utils/currency';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { Transaction } from '@/lib/types/dashboard';

interface RecentTransactionsProps {
  transactions: Transaction[];
  isLoading: boolean;
}

export function RecentTransactions({ transactions, isLoading }: RecentTransactionsProps) {
  if (isLoading) {
    return (
      <Card className="col-span-3">
        <CardHeader>
          <CardTitle>Transações Recentes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="space-y-1 flex-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-4 w-20" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const getTransactionIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'receita':
        return <ArrowUpRight className="h-4 w-4 text-green-600" />;
      case 'despesa':
        return <ArrowDownRight className="h-4 w-4 text-red-600" />;
      case 'transferencia':
        return <ArrowRightLeft className="h-4 w-4 text-blue-600" />;
    }
  };

  const getTransactionTypeLabel = (type: Transaction['type']) => {
    switch (type) {
      case 'receita':
        return 'Receita';
      case 'despesa':
        return 'Despesa';
      case 'transferencia':
        return 'Transferência';
    }
  };

  const getAmountColor = (type: Transaction['type']) => {
    switch (type) {
      case 'receita':
        return 'text-green-600 dark:text-green-400';
      case 'despesa':
        return 'text-red-600 dark:text-red-400';
      case 'transferencia':
        return 'text-blue-600 dark:text-blue-400';
    }
  };

  if (transactions.length === 0) {
    return (
      <Card className="col-span-3">
        <CardHeader>
          <CardTitle>Transações Recentes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6">
            <ArrowUpRight className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
              Nenhuma transação encontrada
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Suas transações aparecerão aqui
            </p>
            <Button>
              Adicionar primeira transação
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="col-span-3">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Transações Recentes</CardTitle>
        <Button variant="outline" size="sm">
          <ExternalLink className="mr-2 h-4 w-4" />
          Ver todas
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {transactions.map((transaction) => (
            <div key={transaction.id} className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
                  {getTransactionIcon(transaction.type)}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                  {transaction.description || getTransactionTypeLabel(transaction.type)}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {format(new Date(transaction.transaction_date), 'dd MMM', { locale: ptBR })}
                  {transaction.category && ` • ${transaction.category}`}
                </p>
              </div>
              <div className="flex-shrink-0">
                <span className={`text-sm font-medium ${getAmountColor(transaction.type)}`}>
                  {transaction.type === 'despesa' ? '-' : '+'}
                  {formatCurrency(Math.abs(transaction.amount))}
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}