'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';

interface MonthlyFlowProps {
  monthlyIncome: number;
  monthlyExpenses: number;
  incomeChange: number;
  expenseChange: number;
  isLoading?: boolean;
}

export function MonthlyFlow({ 
  monthlyIncome, 
  monthlyExpenses, 
  incomeChange, 
  expenseChange, 
  isLoading 
}: MonthlyFlowProps) {
  // Dados mock para o gráfico (já que não temos dados históricos ainda)
  const mockData = [
    { month: 'Jan', receitas: monthlyIncome * 0.8, despesas: monthlyExpenses * 0.9 },
    { month: 'Fev', receitas: monthlyIncome * 0.9, despesas: monthlyExpenses * 0.8 },
    { month: 'Mar', receitas: monthlyIncome * 0.85, despesas: monthlyExpenses * 0.95 },
    { month: 'Abr', receitas: monthlyIncome * 0.95, despesas: monthlyExpenses * 0.85 },
    { month: 'Mai', receitas: monthlyIncome * 1.1, despesas: monthlyExpenses * 0.9 },
    { month: 'Jun', receitas: monthlyIncome, despesas: monthlyExpenses },
  ];

  // Loading state
  if (isLoading) {
    return (
      <div className="col-span-5 bg-white dark:bg-gray-800 rounded-lg p-6 border shadow-sm">
        <div className="mb-4">
          <Skeleton className="h-6 w-48 mb-2" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="h-[300px] w-full flex items-center justify-center">
          <div className="animate-pulse text-gray-500">
            Carregando gráfico...
          </div>
        </div>
      </div>
    );
  }

  // Empty state
  if (!monthlyIncome && !monthlyExpenses) {
    return (
      <div className="col-span-5 bg-white dark:bg-gray-800 rounded-lg p-6 border shadow-sm">
        <div className="text-lg font-semibold mb-2">Fluxo Mensal</div>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Comparação entre receitas e despesas ao longo dos meses
        </p>
        <div className="h-[300px] w-full flex items-center justify-center">
          <div className="text-center text-gray-500">
            <p className="text-4xl mb-2">📊</p>
            <p className="text-lg mb-1">Nenhum dado disponível</p>
            <p className="text-sm">Adicione transações para ver o fluxo mensal</p>
          </div>
        </div>
      </div>
    );
  }

  // Custom tooltip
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
    <div className="col-span-5 bg-white dark:bg-gray-800 rounded-lg p-6 border shadow-sm">
      <div className="mb-4">
        <div className="text-lg font-semibold mb-2">Fluxo Mensal</div>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Comparação entre receitas e despesas ao longo dos meses
        </p>
      </div>
      
      <div className="h-[300px] w-full">
        <ResponsiveContainer 
          width="100%" 
          height={300} 
          minHeight={300}
          minWidth={0}
        >
          <AreaChart
            data={mockData}
            margin={{
              top: 10,
              right: 30,
              left: 20,
              bottom: 0,
            }}
          >
            <defs>
              <linearGradient id="colorReceitas" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#22c55e" stopOpacity={0.1}/>
              </linearGradient>
              <linearGradient id="colorDespesas" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="currentColor"
              className="text-gray-200 dark:text-gray-700"
              opacity={0.5}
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
              tickFormatter={(value) => {
                if (value >= 1000) {
                  return `R$ ${(value / 1000).toFixed(0)}k`;
                }
                return `R$ ${value}`;
              }}
            />
            
            <Tooltip content={<CustomTooltip />} />
            
            <Legend 
              wrapperStyle={{
                paddingTop: '20px',
                fontSize: '14px',
              }}
            />
            
            <Area
              type="monotone"
              dataKey="receitas"
              stackId="1"
              stroke="#22c55e"
              strokeWidth={2}
              fill="url(#colorReceitas)"
              name="Receitas"
            />
            
            <Area
              type="monotone"
              dataKey="despesas"
              stackId="2"
              stroke="#ef4444"
              strokeWidth={2}
              fill="url(#colorDespesas)"
              name="Despesas"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}