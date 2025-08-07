'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { BarChart3 } from 'lucide-react';

interface BalanceAnalysisProps {
  data?: Array<{
    month: string;
    monthlyBalance: number;
    accumulatedBalance: number;
  }>;
  isLoading?: boolean;
}

export function BalanceAnalysis({ data, isLoading }: BalanceAnalysisProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Análise de Saldo</CardTitle>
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
          <CardTitle>Análise de Saldo</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[350px] w-full flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <p className="text-4xl mb-2">📊</p>
              <p>Nenhum dado de saldo encontrado</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const maxAccumulated = Math.max(...data.map(d => d.accumulatedBalance));
  const maxMonthly = Math.max(...data.map(d => d.monthlyBalance));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 shadow-lg">
          <p className="font-medium text-gray-900 dark:text-gray-100 mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-gray-600 dark:text-gray-400">{entry.name}:</span>
              <span className="font-medium text-gray-900 dark:text-gray-100">
                {entry.value.toLocaleString('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                })}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          Análise de Saldo
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Evolução do saldo mensal e acumulado ao longo do ano
        </p>
      </CardHeader>
      <CardContent>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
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
                yAxisId="bar"
                stroke="currentColor"
                className="text-gray-600 dark:text-gray-400"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => {
                  if (value >= 1000) {
                    return `${(value / 1000).toFixed(0)}k`;
                  }
                  return value.toString();
                }}
              />
              <YAxis 
                yAxisId="line"
                orientation="right"
                stroke="currentColor"
                className="text-gray-600 dark:text-gray-400"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => {
                  if (value >= 1000) {
                    return `${(value / 1000).toFixed(0)}k`;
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
              
              {/* Monthly Balance Bars */}
              <Bar
                yAxisId="bar"
                dataKey="monthlyBalance"
                fill="#3b82f6"
                name="Saldo Mês"
                radius={[4, 4, 0, 0]}
              />
              
              {/* Accumulated Balance Line */}
              <Line
                yAxisId="line"
                type="monotone"
                dataKey="accumulatedBalance"
                stroke="#f59e0b"
                strokeWidth={3}
                name="Saldo Acumulado"
                dot={{ fill: '#f59e0b', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: '#f59e0b' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className="bg-blue-50 dark:bg-blue-950 rounded-lg p-4">
            <div className="text-sm text-blue-600 dark:text-blue-400 font-medium">
              Maior Saldo Mensal
            </div>
            <div className="text-lg font-bold text-blue-700 dark:text-blue-300">
              {maxMonthly.toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL',
              })}
            </div>
          </div>
          
          <div className="bg-yellow-50 dark:bg-yellow-950 rounded-lg p-4">
            <div className="text-sm text-yellow-600 dark:text-yellow-400 font-medium">
              Saldo Acumulado Atual
            </div>
            <div className="text-lg font-bold text-yellow-700 dark:text-yellow-300">
              {maxAccumulated.toLocaleString('pt-BR', {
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