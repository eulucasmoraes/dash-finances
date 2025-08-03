'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Target, Upload, CreditCard } from 'lucide-react';
import type { QuickActionType } from '@/lib/types/dashboard';

interface QuickActionsProps {
  onAddTransaction?: () => void;
  onAddGoal?: () => void;
  onUploadExtract?: () => void;
  onAddAccount?: () => void;
}

export function QuickActions({ 
  onAddTransaction, 
  onAddGoal, 
  onUploadExtract, 
  onAddAccount 
}: QuickActionsProps) {
  const quickActions: QuickActionType[] = [
    {
      title: 'Nova Transação',
      description: 'Adicionar receita ou despesa',
      icon: Plus,
      action: onAddTransaction || (() => {}),
      color: 'blue',
    },
    {
      title: 'Nova Meta',
      description: 'Definir objetivo financeiro',
      icon: Target,
      action: onAddGoal || (() => {}),
      color: 'green',
    },
    {
      title: 'Nova Conta',
      description: 'Adicionar conta bancária',
      icon: CreditCard,
      action: onAddAccount || (() => {}),
      color: 'purple',
    },
    {
      title: 'Upload Extrato',
      description: 'Importar transações',
      icon: Upload,
      action: onUploadExtract || (() => {}),
      color: 'orange',
    },
  ];

  const getColorClasses = (color: QuickActionType['color']) => {
    switch (color) {
      case 'blue':
        return 'bg-blue-50 hover:bg-blue-100 text-blue-700 dark:bg-blue-950 dark:hover:bg-blue-900 dark:text-blue-300';
      case 'green':
        return 'bg-green-50 hover:bg-green-100 text-green-700 dark:bg-green-950 dark:hover:bg-green-900 dark:text-green-300';
      case 'purple':
        return 'bg-purple-50 hover:bg-purple-100 text-purple-700 dark:bg-purple-950 dark:hover:bg-purple-900 dark:text-purple-300';
      case 'orange':
        return 'bg-orange-50 hover:bg-orange-100 text-orange-700 dark:bg-orange-950 dark:hover:bg-orange-900 dark:text-orange-300';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ações Rápidas</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-3">
          {quickActions.map((action) => (
            <Button
              key={action.title}
              variant="ghost"
              className={`justify-start h-auto p-4 ${getColorClasses(action.color)}`}
              onClick={action.action}
            >
              <div className="flex items-center space-x-3">
                <action.icon className="h-5 w-5" />
                <div className="text-left">
                  <div className="text-sm font-medium">{action.title}</div>
                  <div className="text-xs opacity-70">{action.description}</div>
                </div>
              </div>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}