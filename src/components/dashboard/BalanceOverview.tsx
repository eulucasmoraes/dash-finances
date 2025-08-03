'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency, getChangeColor, getChangeIcon } from '@/lib/utils/currency';

interface BalanceOverviewProps {
  totalBalance: number;
  balanceChange: number;
  isLoading: boolean;
}

export function BalanceOverview({ totalBalance, balanceChange, isLoading }: BalanceOverviewProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Saldo Total</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-8 w-32 mb-2" />
          <Skeleton className="h-4 w-24" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Saldo Total</CardTitle>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          className="h-4 w-4 text-muted-foreground"
        >
          <path d="M12 2v20m9-9H3" />
        </svg>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{formatCurrency(totalBalance)}</div>
        <p className={`text-xs flex items-center gap-1 ${getChangeColor(balanceChange)}`}>
          <span>{getChangeIcon(balanceChange)}</span>
          {Math.abs(balanceChange).toFixed(1)}% em relação ao mês passado
        </p>
      </CardContent>
    </Card>
  );
}