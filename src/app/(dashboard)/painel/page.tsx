'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';
import { useDashboard } from '@/lib/hooks/useDashboard';
import { BalanceOverview } from '@/components/dashboard/BalanceOverview';
import { DashboardFilters } from '@/components/dashboard/DashboardFilters';
import { IncomeDistribution } from '@/components/dashboard/IncomeDistribution';
import { ExpenseDistribution } from '@/components/dashboard/ExpenseDistribution';
import { CreditCardExpenses } from '@/components/dashboard/CreditCardExpenses';
import { BalanceAnalysis } from '@/components/dashboard/BalanceAnalysis';
import { IncomeVsExpenses } from '@/components/dashboard/IncomeVsExpenses';
import { VerticalGoalsProgress } from '@/components/dashboard/VerticalGoalsProgress';
import { RecentTransactions } from '@/components/dashboard/RecentTransactions';
import { toast } from 'sonner';

// Mock data based on the images provided
const mockIncomeData = {
  rendaPrincipal: 7980,
  rendaConjuge: 7125,
  rendaExtra: 405,
};

const mockExpenseData = [
  { category: 'Financiamento', amount: 4500 },
  { category: 'Moradia', amount: 3188 },
  { category: 'Alimentação', amount: 2149 },
  { category: 'Saúde', amount: 1624 },
  { category: 'Transporte', amount: 790 },
  { category: 'Empréstimo', amount: 767 },
  { category: 'Educação', amount: 600 },
  { category: 'Pessoais', amount: 436 },
  { category: 'Comunicação', amount: 310 },
  { category: 'Lazer', amount: 193 },
];

const mockCreditCardData = {
  total: 1542.50,
  cards: [
    { name: 'C6 Black', amount: 874 },
    { name: 'Nubank', amount: 669 },
  ],
  categories: [
    { category: 'Pessoais', amount: 228 },
    { category: 'Lazer', amount: 193 },
    { category: 'Transporte', amount: 149 },
    { category: 'Serviços Financeiros', amount: 100 },
  ]
};

const mockBalanceAnalysisData = [
  { month: 'JAN', monthlyBalance: 1182, accumulatedBalance: 1182 },
  { month: 'FEV', monthlyBalance: 2360, accumulatedBalance: 3542 },
  { month: 'MAR', monthlyBalance: 2326, accumulatedBalance: 5868 },
  { month: 'ABR', monthlyBalance: 2418, accumulatedBalance: 8286 },
  { month: 'MAI', monthlyBalance: 2085, accumulatedBalance: 10371 },
  { month: 'JUN', monthlyBalance: 2483, accumulatedBalance: 12854 },
  { month: 'JUL', monthlyBalance: 2111, accumulatedBalance: 14965 },
  { month: 'AGO', monthlyBalance: 1977, accumulatedBalance: 16942 },
  { month: 'SET', monthlyBalance: 1939, accumulatedBalance: 18881 },
  { month: 'OUT', monthlyBalance: 1969, accumulatedBalance: 20850 },
  { month: 'NOV', monthlyBalance: 2294, accumulatedBalance: 23144 },
  { month: 'DEZ', monthlyBalance: 3014, accumulatedBalance: 26158 },
];

const mockIncomeVsExpensesData = [
  { month: 'Jan', receita: 15510, despesa: 14328 },
  { month: 'Fev', receita: 26700, despesa: 24340 },
  { month: 'Mar', receita: 19800, despesa: 17474 },
  { month: 'Abr', receita: 18500, despesa: 16082 },
  { month: 'Mai', receita: 17800, despesa: 15715 },
  { month: 'Jun', receita: 18200, despesa: 15717 },
  { month: 'Jul', receita: 17900, despesa: 15789 },
  { month: 'Ago', receita: 18100, despesa: 16123 },
  { month: 'Set', receita: 17700, despesa: 15761 },
  { month: 'Out', receita: 18000, despesa: 16031 },
  { month: 'Nov', receita: 17600, despesa: 15306 },
  { month: 'Dez', receita: 18400, despesa: 15386 },
];

const mockGoalsData = [
  {
    id: '1',
    name: 'Casa Própria',
    targetAmount: 150000,
    currentAmount: 45000,
    targetDate: '2025-12-31',
    category: 'Moradia',
    color: '#3b82f6'
  },
  {
    id: '2',
    name: 'Reserva de Emergência',
    targetAmount: 50000,
    currentAmount: 32000,
    targetDate: '2025-06-30',
    category: 'Emergência',
    color: '#10b981'
  },
  {
    id: '3',
    name: 'Viagem Europa',
    targetAmount: 25000,
    currentAmount: 8500,
    targetDate: '2025-08-15',
    category: 'Lazer',
    color: '#f59e0b'
  },
  {
    id: '4',
    name: 'Novo Carro',
    targetAmount: 80000,
    currentAmount: 15000,
    targetDate: '2026-03-31',
    category: 'Transporte',
    color: '#ef4444'
  },
  {
    id: '5',
    name: 'Investimento',
    targetAmount: 100000,
    currentAmount: 67000,
    targetDate: '2025-12-31',
    category: 'Investimentos',
    color: '#8b5cf6'
  }
];

export default function DashboardPage() {
  const {
    totalBalance,
    balanceChange,
    monthlyIncome,
    monthlyExpenses,
    incomeChange,
    expenseChange,
    recentTransactions,
    isLoading,
    error,
    refreshData,
  } = useDashboard();

  const [filters, setFilters] = useState({
    dateRange: { from: undefined, to: undefined },
    categories: [],
    cards: [],
    status: ['Realizado'],
    people: [],
  });

  const handleRefresh = () => {
    refreshData();
    toast.success('Dados atualizados!');
  };

  const handleFiltersChange = (newFilters: any) => {
    setFilters(newFilters);
    // Here you would typically apply the filters to your data
    console.log('Filters changed:', newFilters);
  };

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader 
          title="Dashboard" 
          description="Visão geral das suas finanças"
        >
          <Button onClick={handleRefresh} size="sm">
            <RefreshCw className="mr-2 h-4 w-4" />
            Tentar novamente
          </Button>
        </PageHeader>
        
        <div className="text-center py-12">
          <div className="text-red-600 text-lg font-medium mb-2">
            Erro ao carregar dados
          </div>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {error}
          </p>
          <Button onClick={handleRefresh}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Tentar novamente
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader 
        title="Dashboard" 
        description="Visão geral das suas finanças"
      >
        <Button onClick={handleRefresh} variant="outline" size="sm" disabled={isLoading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Atualizar
        </Button>
      </PageHeader>

      {/* Filters */}
      <DashboardFilters 
        onFiltersChange={handleFiltersChange}
        initialFilters={filters}
      />

      {/* Main Metrics */}
      <div className="grid gap-4 grid-cols-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border shadow-sm">
          <div className="text-sm font-medium text-muted-foreground">Saldo Total</div>
          <div className="text-2xl font-bold text-foreground">
            {totalBalance.toLocaleString('pt-BR', {
              style: 'currency',
              currency: 'BRL',
            })}
          </div>
          <p className="text-xs text-muted-foreground">
            {balanceChange >= 0 ? '+' : ''}{balanceChange.toFixed(1)}% vs. mês anterior
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border shadow-sm">
          <div className="text-sm font-medium text-muted-foreground">Receitas do Mês</div>
          <div className="text-2xl font-bold text-green-600">
            {monthlyIncome.toLocaleString('pt-BR', {
              style: 'currency',
              currency: 'BRL',
            })}
          </div>
          <p className="text-xs text-muted-foreground">
            {incomeChange >= 0 ? '+' : ''}{incomeChange.toFixed(1)}% vs. mês anterior
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border shadow-sm">
          <div className="text-sm font-medium text-muted-foreground">Despesas do Mês</div>
          <div className="text-2xl font-bold text-red-600">
            {monthlyExpenses.toLocaleString('pt-BR', {
              style: 'currency',
              currency: 'BRL',
            })}
          </div>
          <p className="text-xs text-muted-foreground">
            {expenseChange >= 0 ? '+' : ''}{expenseChange.toFixed(1)}% vs. mês anterior
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border shadow-sm">
          <div className="text-sm font-medium text-muted-foreground">Economia do Mês</div>
          <div className={`text-2xl font-bold ${
            (monthlyIncome - monthlyExpenses) >= 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            {(monthlyIncome - monthlyExpenses).toLocaleString('pt-BR', {
              style: 'currency',
              currency: 'BRL',
            })}
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Income Distribution */}
        <IncomeDistribution 
          data={mockIncomeData}
          isLoading={isLoading}
        />

        {/* Expense Distribution */}
        <ExpenseDistribution 
          data={mockExpenseData}
          isLoading={isLoading}
        />
      </div>

      {/* Credit Card Expenses */}
      <CreditCardExpenses 
        data={mockCreditCardData}
        isLoading={isLoading}
      />

      {/* Balance Analysis */}
      <BalanceAnalysis 
        data={mockBalanceAnalysisData}
        isLoading={isLoading}
      />

      {/* Income vs Expenses Evolution */}
      <IncomeVsExpenses 
        data={mockIncomeVsExpensesData}
        isLoading={isLoading}
      />

      {/* Goals Progress */}
      <VerticalGoalsProgress 
        goals={mockGoalsData}
        isLoading={isLoading}
      />

      {/* Recent Transactions */}
      <RecentTransactions 
        transactions={recentTransactions}
        isLoading={isLoading}
      />
    </div>
  );
}