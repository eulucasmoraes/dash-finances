'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { formatCurrency, getChangeColor, getChangeIcon } from '@/lib/utils/currency';

interface MonthlyFlowProps {
  monthlyIncome: number;
  monthlyExpenses: number;
  incomeChange: number;
  expenseChange: number;
  isLoading: boolean;
}

export function MonthlyFlow({ 
  monthlyIncome, 
  monthlyExpenses, 
  incomeChange, 
  expenseChange, 
  isLoading 
}: MonthlyFlowProps) {
  if (isLoading) {
    return (
      <Card className="col-span-4">
        <CardHeader>
          <CardTitle>Fluxo Mensal</CardTitle>
        </CardHeader>
        <CardContent className="pl-2">
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  const data = [
    {
      name: 'Receitas',
      value: monthlyIncome,
      fill: '#22c55e',
    },
    {
      name: 'Despesas',
      value: monthlyExpenses,
      fill: '#ef4444',
    },
  ];

  const netFlow = monthlyIncome - monthlyExpenses;

  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>Fluxo Mensal</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Métricas */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Receitas</p>
              <div className="text-xl font-bold text-green-600">
                {formatCurrency(monthlyIncome)}
              </div>
              <p className={`text-xs flex items-center gap-1 ${getChangeColor(incomeChange)}`}>
                <span>{getChangeIcon(incomeChange)}</span>
                {Math.abs(incomeChange).toFixed(1)}%
              </p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Despesas</p>
              <div className="text-xl font-bold text-red-600">
                {formatCurrency(monthlyExpenses)}
              </div>
              <p className={`text-xs flex items-center gap-1 ${getChangeColor(-expenseChange)}`}>
                <span>{getChangeIcon(-expenseChange)}</span>
                {Math.abs(expenseChange).toFixed(1)}%
              </p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Saldo Líquido</p>
              <div className={`text-xl font-bold ${netFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(netFlow)}
              </div>
            </div>
          </div>

          {/* Gráfico */}
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <XAxis 
                  dataKey="name" 
                  axisLine={false}
                  tickLine={false}
                  className="text-xs"
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  className="text-xs"
                  tickFormatter={(value) => 
                    new Intl.NumberFormat('pt-BR', {
                      notation: 'compact',
                      style: 'currency',
                      currency: 'BRL',
                    }).format(value)
                  }
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}