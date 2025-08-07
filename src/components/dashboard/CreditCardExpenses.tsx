'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { CreditCard } from 'lucide-react';

interface CreditCardExpensesProps {
  data?: {
    total: number;
    cards: Array<{
      name: string;
      amount: number;
      color?: string;
    }>;
    categories: Array<{
      category: string;
      amount: number;
    }>;
  };
  isLoading?: boolean;
}

const CARD_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export function CreditCardExpenses({ data, isLoading }: CreditCardExpensesProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Gastos com Cartões</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <Skeleton className="h-8 w-32" />
              <Skeleton className="h-16 w-24" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Skeleton className="h-48 w-full" />
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-6 w-full" />
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Gastos com Cartões</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <p className="text-4xl mb-2">💳</p>
              <p>Nenhum gasto com cartão encontrado</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const cardsWithColors = data.cards.map((card, index) => ({
    ...card,
    color: card.color || CARD_COLORS[index % CARD_COLORS.length]
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 shadow-lg">
          <p className="font-medium text-gray-900 dark:text-gray-100">{data.name || data.payload.category}</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {data.value.toLocaleString('pt-BR', {
              style: 'currency',
              currency: 'BRL',
            })}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Gastos com Cartões
        </CardTitle>
        <div className="text-2xl font-bold text-blue-600">
          {data.total.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          })}
        </div>
        <p className="text-sm text-muted-foreground">Referente ao período selecionado</p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Distribuição por Cartões */}
          <div>
            <h4 className="text-sm font-medium mb-4">Distribuição por Cartões</h4>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={cardsWithColors}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="amount"
                    label={({ percent }) => percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : ''}
                    labelLine={false}
                  >
                    {cardsWithColors.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            {/* Legend for cards */}
            <div className="flex flex-wrap gap-4 mt-2">
              {cardsWithColors.map((card, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: card.color }}
                  />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {card.name}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Gastos por Categoria */}
          <div>
            <h4 className="text-sm font-medium mb-4">Gastos por Categoria</h4>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="horizontal"
                  data={data.categories.slice(0, 5)}
                  margin={{ top: 5, right: 30, left: 60, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-gray-200 dark:text-gray-700" opacity={0.3} />
                  <XAxis 
                    type="number" 
                    stroke="currentColor"
                    className="text-gray-600 dark:text-gray-400"
                    fontSize={11}
                    tickFormatter={(value) => `${value}`}
                  />
                  <YAxis 
                    type="category" 
                    dataKey="category" 
                    stroke="currentColor"
                    className="text-gray-600 dark:text-gray-400"
                    fontSize={11}
                    width={55}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar 
                    dataKey="amount" 
                    fill="#3b82f6"
                    radius={[0, 3, 3, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Card Visual */}
        <div className="mt-6 p-4 bg-gradient-to-r from-gray-700 to-gray-900 rounded-lg text-white relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-sm opacity-75 mb-1">VISA</div>
              <div className="text-lg font-mono tracking-wider">
                •••• •••• •••• {data.cards[0]?.name.slice(-4) || '****'}
              </div>
              <div className="text-xs opacity-75 mt-2">Cartão Principal</div>
            </div>
            <div className="text-right">
              <div className="text-xs opacity-75">Limite Disponível</div>
              <div className="text-sm font-semibold">
                {((data.total * 2) - data.total).toLocaleString('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                })}
              </div>
            </div>
          </div>
          
          {/* Card chip visual */}
          <div className="absolute top-4 right-16 w-8 h-6 bg-yellow-400 rounded opacity-80"></div>
        </div>
      </CardContent>
    </Card>
  );
}