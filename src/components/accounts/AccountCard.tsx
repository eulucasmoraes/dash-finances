'use client';

import { 
  CreditCard, 
  PiggyBank, 
  Coins, 
  MoreVertical, 
  Edit2, 
  Eye, 
  Trash2,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { getBankByName } from '@/lib/utils/banks';
import { ACCOUNT_TYPE_LABELS } from '@/lib/utils/banks';
import { AccountBalance } from './AccountBalance';
import type { AccountCardProps } from '@/lib/types/accounts';

const ACCOUNT_ICONS = {
  corrente: CreditCard,
  poupanca: PiggyBank,
  caixinha: Coins,
};

export function AccountCard({ 
  account, 
  onEdit, 
  onDelete, 
  onViewDetails,
  onToggleStatus,
  className 
}: AccountCardProps) {
  const Icon = ACCOUNT_ICONS[account.account_type];
  const bank = getBankByName(account.bank_name);
  
  const handleToggleStatus = () => {
    if (onToggleStatus) {
      onToggleStatus(account.id, !account.is_active);
    }
  };
  
  return (
    <Card className={cn(
      "relative transition-all hover:shadow-md",
      !account.is_active && "opacity-60",
      className
    )}>
      {/* Indicador de cor */}
      <div 
        className="absolute top-0 left-0 w-1 h-full rounded-l-lg"
        style={{ backgroundColor: account.display_color }}
      />
      
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div 
              className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: `${account.display_color}20` }}
            >
              <Icon 
                className="w-4 h-4" 
                style={{ color: account.display_color }} 
              />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-sm truncate">
                {account.name}
              </h3>
              <p className="text-xs text-muted-foreground truncate">
                {account.bank_name}
              </p>
            </div>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {onViewDetails && (
                <DropdownMenuItem onClick={() => onViewDetails(account)}>
                  <Eye className="mr-2 h-4 w-4" />
                  Ver detalhes
                </DropdownMenuItem>
              )}
              {onEdit && (
                <DropdownMenuItem onClick={() => onEdit(account)}>
                  <Edit2 className="mr-2 h-4 w-4" />
                  Editar
                </DropdownMenuItem>
              )}
              <DropdownMenuItem>
                {account.is_active ? (
                  <>
                    <ToggleLeft className="mr-2 h-4 w-4" />
                    Desativar
                  </>
                ) : (
                  <>
                    <ToggleRight className="mr-2 h-4 w-4" />
                    Ativar
                  </>
                )}
              </DropdownMenuItem>
              {onDelete && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={() => onDelete(account.id)}
                    className="text-red-600 focus:text-red-600"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Excluir
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="space-y-3">
          {/* Saldo */}
          <AccountBalance 
            account={account} 
            size="md"
            showYield={true}
          />
          
          {/* Tipo e status */}
          <div className="flex items-center justify-between">
            <Badge 
              variant="secondary" 
              className="text-xs"
              style={{ 
                backgroundColor: `${account.display_color}15`,
                color: account.display_color,
                borderColor: `${account.display_color}30`
              }}
            >
              {ACCOUNT_TYPE_LABELS[account.account_type]}
            </Badge>
            
            {!account.is_active && (
              <Badge variant="outline" className="text-xs text-muted-foreground">
                Inativa
              </Badge>
            )}
          </div>
          
          {/* Informações extras para mobile */}
          <div className="sm:hidden">
            {bank && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <div 
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: bank.color }}
                />
                <span>{bank.category === 'digital' ? 'Digital' : 
                       bank.category === 'tradicional' ? 'Tradicional' : 'Fintech'}</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}