'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/lib/utils/currency';
import { TrendingUp, TrendingDown, DollarSign, PiggyBank } from 'lucide-react';

interface BalanceOverviewProps {
  totalBalance: number;
  balanceChange: number;
  isLoading?: boolean;
  // Props opcionais para versão completa
  monthlyIncome?: number;
  monthlyExpenses?: number;
  incomeChange?: number;
  expenseChange?: number;
  // Prop para controlar se deve mostrar apenas o saldo ou todos os cards
  showAllCards?: boolean;
}

export function BalanceOverview({
  totalBalance,
  balanceChange,
  monthlyIncome = 0,
  monthlyExpenses = 0,
  incomeChange = 0,
  expenseChange = 0,
  isLoading = false,
  showAllCards = false,
}: BalanceOverviewProps) {
  const savings = monthlyIncome - monthlyExpenses;
  const savingsPercentage = monthlyIncome > 0 ? (savings / monthlyIncome) * 100 : 0;

  // Versão simples - apenas saldo total
  if (!showAllCards) {
    if (isLoading) {
      return (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border shadow-sm">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-4" />
          </div>
          <Skeleton className="h-8 w-32 mb-2" />
          <Skeleton className="h-3 w-20" />
        </div>
      );
    }

    const isPositive = balanceChange >= 0;
    const changeColor = isPositive ? "text-green-600" : "text-red-600";
    const TrendIcon = isPositive ? TrendingUp : TrendingDown;

    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border shadow-sm">
        <div className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div className="text-sm font-medium">Saldo Total</div>
          <DollarSign className="h-4 w-4 text-blue-600" />
        </div>
        <div className="text-2xl font-bold">
          {totalBalance.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          })}
        </div>
        <div className="flex items-center gap-1 text-xs mt-1">
          <TrendIcon className={`h-3 w-3 ${changeColor}`} />
          <span className={changeColor}>
            {isPositive ? '+' : ''}
            {typeof balanceChange === 'number' ? balanceChange.toFixed(1) : '0.0'}%
          </span>
          <span className="text-gray-600 dark:text-gray-400 ml-1">
            vs. mês anterior
          </span>
        </div>
      </div>
    );
  }

  // Versão completa - todos os cards
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-32 mb-2" />
              <Skeleton className="h-3 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: "Saldo Total",
      value: totalBalance,
      change: balanceChange,
      icon: DollarSign,
      color: "text-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-950",
    },
    {
      title: "Receitas",
      value: monthlyIncome,
      change: incomeChange,
      icon: TrendingUp,
      color: "text-green-600",
      bgColor: "bg-green-50 dark:bg-green-950",
    },
    {
      title: "Despesas",
      value: monthlyExpenses,
      change: expenseChange,
      icon: TrendingDown,
      color: "text-red-600",
      bgColor: "bg-red-50 dark:bg-red-950",
    },
    {
      title: "Economia",
      value: savings,
      change: savingsPercentage,
      icon: PiggyBank,
      color: "text-purple-600",
      bgColor: "bg-purple-50 dark:bg-purple-950",
      isPercentage: true,
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, index) => {
        const Icon = card.icon;
        const isPositive = (card.change || 0) >= 0;
        const changeColor = isPositive ? "text-green-600" : "text-red-600";
        const TrendIcon = isPositive ? TrendingUp : TrendingDown;

        return (
          <Card key={index} className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${card.bgColor}`}>
                <Icon className={`h-4 w-4 ${card.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground mb-2">
                {formatCurrency(card.value)}
              </div>
              <div className="flex items-center gap-1 text-xs">
                <TrendIcon className={`h-3 w-3 ${changeColor}`} />
                <span className={changeColor}>
                  {isPositive ? '+' : ''}
                  {card.isPercentage 
                    ? `${typeof card.change === 'number' ? card.change.toFixed(1) : '0.0'}%` 
                    : `${typeof card.change === 'number' ? card.change.toFixed(1) : '0.0'}%`
                  }
                </span>
                <span className="text-muted-foreground ml-1">
                  vs. mês anterior
                </span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}