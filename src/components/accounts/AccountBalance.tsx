'use client';

import { Eye, EyeOff, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils/currency';
import type { Account } from '@/lib/types/accounts';

interface AccountBalanceProps {
  account: Account;
  size?: 'sm' | 'md' | 'lg';
  showVisibilityToggle?: boolean;
  showYield?: boolean;
  className?: string;
}

export function AccountBalance({ 
  account, 
  size = 'md',
  showVisibilityToggle = true,
  showYield = true,
  className 
}: AccountBalanceProps) {
  const [isVisible, setIsVisible] = useState(true);

  const sizeClasses = {
    sm: {
      balance: 'text-lg font-semibold',
      yield: 'text-xs',
      icon: 'h-3 w-3'
    },
    md: {
      balance: 'text-xl font-bold',
      yield: 'text-sm',
      icon: 'h-4 w-4'
    },
    lg: {
      balance: 'text-2xl font-bold',
      yield: 'text-base',
      icon: 'h-5 w-5'
    }
  };

  const currentSize = sizeClasses[size];
  const isPositive = account.balance >= 0;

  return (
    <div className={cn("space-y-1", className)}>
      <div className="flex items-center gap-2">
        <div className={cn(
          currentSize.balance,
          isPositive ? "text-foreground" : "text-red-500"
        )}>
          {isVisible ? (
            formatCurrency(account.balance)
          ) : (
            <span className="text-muted-foreground">••••••</span>
          )}
        </div>
        
        {showVisibilityToggle && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-auto p-1"
            onClick={() => setIsVisible(!isVisible)}
          >
            {isVisible ? (
              <EyeOff className={currentSize.icon} />
            ) : (
              <Eye className={currentSize.icon} />
            )}
          </Button>
        )}
      </div>

      {/* Rendimento para caixinhas */}
      {showYield && account.account_type === 'caixinha' && account.yield_rate && (
        <div className={cn(
          "flex items-center gap-1 text-green-600",
          currentSize.yield
        )}>
          <TrendingUp className={cn(currentSize.icon, "text-green-500")} />
          <span>
            {account.yield_rate.toFixed(2)}% a.a.
          </span>
        </div>
      )}

      {/* Indicador de saldo negativo */}
      {!isPositive && (
        <p className={cn(
          "text-red-500 font-medium",
          currentSize.yield
        )}>
          Saldo em descoberto
        </p>
      )}
    </div>
  );
}