'use client';

import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';
import { useDashboard } from '@/lib/hooks/useDashboard';
import { WelcomeCard } from '@/components/dashboard/WelcomeCard';
import { BalanceOverview } from '@/components/dashboard/BalanceOverview';
import { MonthlyFlow } from '@/components/dashboard/MonthlyFlow';
import { GoalsProgress } from '@/components/dashboard/GoalsProgress';
import { RecentTransactions } from '@/components/dashboard/RecentTransactions';
import { QuickActions } from '@/components/dashboard/QuickActions';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

export default function DashboardPage() {
  const {
    totalBalance,
    balanceChange,
    monthlyIncome,
    monthlyExpenses,
    incomeChange,
    expenseChange,
    accounts,
    recentTransactions,
    activeGoals,
    isLoading,
    error,
    refreshData,
  } = useDashboard();

  const handleRefresh = () => {
    refreshData();
    toast.success('Dados atualizados!');
  };

  const handleAddTransaction = () => {
    toast.info('Funcionalidade em breve', {
      description: 'O formulário de transações será implementado na próxima etapa',
    });
  };

  const handleAddGoal = () => {
    toast.info('Funcionalidade em breve', {
      description: 'O formulário de metas será implementado em breve',
    });
  };

  const handleAddAccount = () => {
    toast.info('Funcionalidade em breve', {
      description: 'O formulário de contas será implementado em breve',
    });
  };

  const handleUploadExtract = () => {
    toast.info('Funcionalidade em breve', {
      description: 'O upload de extratos será implementado em versões futuras',
    });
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
      <PageHeader 
        title="Dashboard" 
        description="Visão geral das suas finanças"
      >
        <Button onClick={handleRefresh} variant="outline" size="sm" disabled={isLoading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Atualizar
        </Button>
      </PageHeader>

      {/* Mobile Layout */}
      <div className="lg:hidden space-y-4">
        <WelcomeCard />
        
        <div className="grid gap-4 grid-cols-2">
          <BalanceOverview
            totalBalance={totalBalance}
            balanceChange={balanceChange}
            isLoading={isLoading}
          />
          <div className="space-y-4">
            {isLoading ? (
              <Skeleton className="h-24 w-full" />
            ) : (
              <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border shadow-sm">
                <div className="text-sm text-gray-600 dark:text-gray-400">Economia do Mês</div>
                <div className={`text-lg font-bold ${
                  (monthlyIncome - monthlyExpenses) >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {(monthlyIncome - monthlyExpenses).toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        <MonthlyFlow
          monthlyIncome={monthlyIncome}
          monthlyExpenses={monthlyExpenses}
          incomeChange={incomeChange}
          expenseChange={expenseChange}
          isLoading={isLoading}
        />

        <GoalsProgress goals={activeGoals} isLoading={isLoading} />
        <RecentTransactions transactions={recentTransactions} isLoading={isLoading} />
        <QuickActions
          onAddTransaction={handleAddTransaction}
          onAddGoal={handleAddGoal}
          onAddAccount={handleAddAccount}
          onUploadExtract={handleUploadExtract}
        />
      </div>

      {/* Desktop Layout */}
      <div className="hidden lg:block space-y-6">
        {/* Welcome Row */}
        <div className="grid gap-4 grid-cols-7">
          <div className="col-span-5">
            <WelcomeCard />
          </div>
          <div className="col-span-2">
            <QuickActions
              onAddTransaction={handleAddTransaction}
              onAddGoal={handleAddGoal}
              onAddAccount={handleAddAccount}
              onUploadExtract={handleUploadExtract}
            />
          </div>
        </div>

        {/* Metrics Row */}
        <div className="grid gap-4 grid-cols-4">
          <BalanceOverview
            totalBalance={totalBalance}
            balanceChange={balanceChange}
            isLoading={isLoading}
          />
          
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border shadow-sm">
            <div className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="text-sm font-medium">Receitas do Mês</div>
            </div>
            <div className="text-2xl font-bold text-green-600">
              {isLoading ? <Skeleton className="h-8 w-24" /> : (monthlyIncome.toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL',
              }))}
            </div>
            {!isLoading && (
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {incomeChange >= 0 ? '+' : ''}{incomeChange.toFixed(1)}% em relação ao mês passado
              </p>
            )}
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border shadow-sm">
            <div className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="text-sm font-medium">Despesas do Mês</div>
            </div>
            <div className="text-2xl font-bold text-red-600">
              {isLoading ? <Skeleton className="h-8 w-24" /> : (monthlyExpenses.toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL',
              }))}
            </div>
            {!isLoading && (
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {expenseChange >= 0 ? '+' : ''}{expenseChange.toFixed(1)}% em relação ao mês passado
              </p>
            )}
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border shadow-sm">
            <div className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="text-sm font-medium">Economia do Mês</div>
            </div>
            <div className={`text-2xl font-bold ${
              (monthlyIncome - monthlyExpenses) >= 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {isLoading ? <Skeleton className="h-8 w-24" /> : ((monthlyIncome - monthlyExpenses).toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL',
              }))}
            </div>
          </div>
        </div>

        {/* Charts and Goals Row */}
        <div className="grid gap-4 grid-cols-7">
          <MonthlyFlow
            monthlyIncome={monthlyIncome}
            monthlyExpenses={monthlyExpenses}
            incomeChange={incomeChange}
            expenseChange={expenseChange}
            isLoading={isLoading}
          />
          <GoalsProgress goals={activeGoals} isLoading={isLoading} />
        </div>

        {/* Recent Transactions */}
        <RecentTransactions transactions={recentTransactions} isLoading={isLoading} />
      </div>
    </div>
  );
}