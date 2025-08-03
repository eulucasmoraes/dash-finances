'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Target } from 'lucide-react';
import { formatCurrency } from '@/lib/utils/currency';
import type { Goal } from '@/lib/types/dashboard';

interface GoalsProgressProps {
  goals: Goal[];
  isLoading: boolean;
}

export function GoalsProgress({ goals, isLoading }: GoalsProgressProps) {
  if (isLoading) {
    return (
      <Card className="col-span-3">
        <CardHeader>
          <CardTitle>Progresso das Metas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-2 w-full" />
                <Skeleton className="h-3 w-24" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Ordenar por progresso (mais próximo de completar primeiro)
  const sortedGoals = goals
    .map(goal => ({
      ...goal,
      progress: (goal.current_amount / goal.target_amount) * 100,
    }))
    .sort((a, b) => b.progress - a.progress)
    .slice(0, 3);

  if (goals.length === 0) {
    return (
      <Card className="col-span-3">
        <CardHeader>
          <CardTitle>Progresso das Metas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6">
            <Target className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
              Nenhuma meta definida
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Defina suas metas financeiras e acompanhe seu progresso
            </p>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Criar primeira meta
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="col-span-3">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Progresso das Metas</CardTitle>
        <Button variant="outline" size="sm">
          <Plus className="mr-2 h-4 w-4" />
          Nova Meta
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sortedGoals.map((goal) => (
            <div key={goal.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium">{goal.name}</h4>
                <span className="text-sm text-muted-foreground">
                  {goal.progress.toFixed(0)}%
                </span>
              </div>
              <Progress value={goal.progress} className="h-2" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{formatCurrency(goal.current_amount)}</span>
                <span>{formatCurrency(goal.target_amount)}</span>
              </div>
            </div>
          ))}
          
          {goals.length > 3 && (
            <Button variant="ghost" className="w-full mt-4">
              Ver todas as metas ({goals.length})
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}