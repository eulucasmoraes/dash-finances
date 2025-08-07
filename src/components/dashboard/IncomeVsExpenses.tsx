'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface IncomeVsExpensesProps {
  data?: Array<{
    month: string;
    receita: number;
    despesa: number;
  }>;
  isLoading?: boolean;
}

export function IncomeVsExpenses({ data, isLoading }: IncomeVsExpensesProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Evolução Receitas x Despesas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[350px] w-full flex items-center justify-center">
            <Skeleton className="h-full w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Evolução Receitas x Despesas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[350px] w-full flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <p className="text-4xl mb-2">📈</p>
              <p>Nenhum dado de evolução encontrado</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Calculate statistics
  const totalReceita = data.reduce((sum, item) => sum + item.receita, 0);
  const totalDespesa = data.reduce((sum, item) => sum + item.despesa, 0);
  const avgReceita = totalReceita / data.length;
  const avgDespesa = totalDespesa / data.length;
  const saldoMedio = avgReceita - avgDespesa;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const receita = payload.find((p: any) => p.dataKey === 'receita')?.value || 0;
      const despesa = payload.find((p: any) => p.dataKey === 'despesa')?.value || 0;
      const saldo = receita - despesa;
      
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 shadow-lg">
          <p className="font-medium text-gray-900 dark:text-gray-100 mb-2">{label} 2025</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-gray-600 dark:text-gray-400 capitalize">{entry.dataKey}:</span>
              <span className="font-medium text-gray-900 dark:text-gray-100">
                {entry.value.toLocaleString('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                })}
              </span>
            </div>
          ))}
          <div className="border-t border-gray-200 dark:border-gray-600 mt-2 pt-2">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-600 dark:text-gray-400">Saldo:</span>
              <span className={`font-medium ${saldo >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {saldo.toLocaleString('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                })}
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  // Determine max value for Y axis
  const maxValue = Math.max(
    ...data.map(d => Math.max(d.receita, d.despesa))
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Evolução Receitas x Despesas</CardTitle>
        <p className="text-sm text-muted-foreground">
          Comparativo mensal ao longo de 2025
        </p>
      </CardHeader>
      <CardContent>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke="currentColor" 
                className="text-gray-200 dark:text-gray-700" 
                opacity={0.3} 
              />
              <XAxis 
                dataKey="month" 
                stroke="currentColor"
                className="text-gray-600 dark:text-gray-400"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                stroke="currentColor"
                className="text-gray-600 dark:text-gray-400"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                domain={[0, maxValue * 1.1]}
                tickFormatter={(value) => {
                  if (value >= 1000) {
                    return `${(value / 1000).toFixed(0)}K`;
                  }
                  return value.toString();
                }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                wrapperStyle={{
                  paddingTop: '20px',
                  fontSize: '14px',
                }}
              />
              
              {/* Income Line */}
              <Line
                type="monotone"
                dataKey="receita"
                stroke="#10b981"
                strokeWidth={3}
                name="Receita"
                dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: '#10b981' }}
              />
              
              {/* Expense Line */}
              <Line
                type="monotone"
                dataKey="despesa"
                stroke="#ef4444"
                strokeWidth={3}
                name="Despesa"
                dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: '#ef4444' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Summary Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="bg-green-50 dark:bg-green-950 rounded-lg p-4">
            <div className="flex items-center gap-2 text-green-600 dark:text-green-400 mb-1">
              <TrendingUp className="h-4 w-4" />
              <span className="text-sm font-medium">Receita Média</span>
            </div>
            <div className="text-lg font-bold text-green-700 dark:text-green-300">
              {avgReceita.toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL',
              })}
            </div>
          </div>
          
          <div className="bg-red-50 dark:bg-red-950 rounded-lg p-4">
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400 mb-1">
              <TrendingDown className="h-4 w-4" />
              <span className="text-sm font-medium">Despesa Média</span>
            </div>
            <div className="text-lg font-bold text-red-700 dark:text-red-300">
              {avgDespesa.toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL',
              })}
            </div>
          </div>

          <div className={`${saldoMedio >= 0 ? 'bg-blue-50 dark:bg-blue-950' : 'bg-orange-50 dark:bg-orange-950'} rounded-lg p-4`}>
            <div className={`text-sm font-medium mb-1 ${saldoMedio >= 0 ? 'text-blue-600 dark:text-blue-400' : 'text-orange-600 dark:text-orange-400'}`}>
              Saldo Médio
            </div>
            <div className={`text-lg font-bold ${saldoMedio >= 0 ? 'text-blue-700 dark:text-blue-300' : 'text-orange-700 dark:text-orange-300'}`}>
              {saldoMedio.toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL',
              })}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}