'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Target, TrendingUp, Calendar } from 'lucide-react';

interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate?: string;
  category?: string;
  color?: string;
}

interface VerticalGoalsProgressProps {
  goals?: Goal[];
  isLoading?: boolean;
}

const DEFAULT_COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', 
  '#06b6d4', '#84cc16', '#f97316', '#ec4899', '#6366f1'
];

export function VerticalGoalsProgress({ goals, isLoading }: VerticalGoalsProgressProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Progresso das Metas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!goals || goals.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Progresso das Metas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Nenhuma meta encontrada</p>
            <p className="text-sm text-muted-foreground mt-1">
              Crie suas primeiras metas financeiras
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const goalsWithColors = goals.map((goal, index) => ({
    ...goal,
    color: goal.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length]
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Progresso das Metas
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Acompanhe o progresso das suas metas financeiras
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {goalsWithColors.map((goal) => {
            const progressPercentage = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
            const remaining = Math.max(goal.targetAmount - goal.currentAmount, 0);
            const isCompleted = goal.currentAmount >= goal.targetAmount;

            return (
              <div key={goal.id} className="space-y-3">
                {/* Goal Header */}
                <div className="text-center">
                  <h4 className="font-medium text-sm text-foreground truncate" title={goal.name}>
                    {goal.name}
                  </h4>
                  {goal.category && (
                    <p className="text-xs text-muted-foreground">{goal.category}</p>
                  )}
                </div>

                {/* Vertical Progress Bar */}
                <div className="flex flex-col items-center">
                  <div className="relative w-8 h-32 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    {/* Progress Fill */}
                    <div
                      className="absolute bottom-0 w-full rounded-full transition-all duration-500 ease-out"
                      style={{
                        height: `${progressPercentage}%`,
                        backgroundColor: goal.color,
                      }}
                    />
                    
                    {/* Completion indicator */}
                    {isCompleted && (
                      <div className="absolute top-1 left-1/2 transform -translate-x-1/2">
                        <TrendingUp className="h-3 w-3 text-white" />
                      </div>
                    )}
                  </div>
                  
                  {/* Percentage */}
                  <div className="mt-2 text-sm font-medium" style={{ color: goal.color }}>
                    {progressPercentage.toFixed(0)}%
                  </div>
                </div>

                {/* Goal Details */}
                <div className="space-y-2 text-center">
                  {/* Current vs Target */}
                  <div className="space-y-1">
                    <div className="text-xs text-muted-foreground">Atual</div>
                    <div className="text-sm font-semibold text-foreground">
                      {goal.currentAmount.toLocaleString('pt-BR', {
                        style: 'currency',
                        currency: 'BRL',
                      })}
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="text-xs text-muted-foreground">Meta</div>
                    <div className="text-sm font-semibold text-foreground">
                      {goal.targetAmount.toLocaleString('pt-BR', {
                        style: 'currency',
                        currency: 'BRL',
                      })}
                    </div>
                  </div>

                  {/* Remaining Amount */}
                  {!isCompleted && (
                    <div className="space-y-1">
                      <div className="text-xs text-muted-foreground">Faltam</div>
                      <div className="text-sm font-medium text-orange-600 dark:text-orange-400">
                        {remaining.toLocaleString('pt-BR', {
                          style: 'currency',
                          currency: 'BRL',
                        })}
                      </div>
                    </div>
                  )}

                  {/* Target Date */}
                  {goal.targetDate && (
                    <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {new Date(goal.targetDate).toLocaleDateString('pt-BR')}
                    </div>
                  )}

                  {/* Status Badge */}
                  <div className="mt-2">
                    {isCompleted ? (
                      <div className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-full text-xs">
                        <TrendingUp className="h-3 w-3" />
                        Concluída
                      </div>
                    ) : progressPercentage >= 75 ? (
                      <div className="inline-flex items-center px-2 py-1 bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300 rounded-full text-xs">
                        Quase lá!
                      </div>
                    ) : progressPercentage >= 50 ? (
                      <div className="inline-flex items-center px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full text-xs">
                        No caminho
                      </div>
                    ) : (
                      <div className="inline-flex items-center px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full text-xs">
                        Iniciando
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        {goals.length > 0 && (
          <div className="mt-6 pt-4 border-t">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-sm text-muted-foreground">Total de Metas</div>
                <div className="text-lg font-semibold text-foreground">{goals.length}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Concluídas</div>
                <div className="text-lg font-semibold text-green-600">
                  {goals.filter(g => g.currentAmount >= g.targetAmount).length}
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Em Progresso</div>
                <div className="text-lg font-semibold text-blue-600">
                  {goals.filter(g => g.currentAmount < g.targetAmount && g.currentAmount > 0).length}
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Valor Total</div>
                <div className="text-lg font-semibold text-foreground">
                  {goals.reduce((sum, goal) => sum + goal.targetAmount, 0).toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}