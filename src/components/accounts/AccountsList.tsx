'use client';

import { useState } from 'react';
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  Plus,
  Wallet,
  Eye,
  EyeOff
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils/currency';
import { ACCOUNT_TYPE_LABELS, BRAZILIAN_BANKS } from '@/lib/utils/banks';
import { AccountCard } from './AccountCard';
import type { Account, AccountSort, AccountFilters } from '@/lib/types/accounts';

interface AccountsListProps {
  accounts: Account[];
  isLoading?: boolean;
  onSort?: (sort: AccountSort) => void;
  sort?: AccountSort;
  onFilter?: (filters: AccountFilters) => void;
  filters?: AccountFilters;
  onAccountEdit?: (account: Account) => void;
  onAccountDelete?: (accountId: string) => void;
  onAccountView?: (account: Account) => void;
  onAccountToggleStatus?: (accountId: string, isActive: boolean) => void;
  onAddAccount?: () => void;
  className?: string;
}

export function AccountsList({
  accounts,
  isLoading,
  onSort,
  sort,
  onFilter,
  filters = {},
  onAccountEdit,
  onAccountDelete,
  onAccountView,
  onAccountToggleStatus,
  onAddAccount,
  className
}: AccountsListProps) {
  const [searchTerm, setSearchTerm] = useState(filters.search || '');
  const [showFilters, setShowFilters] = useState(false);
  const [balanceVisible, setBalanceVisible] = useState(true);

  // Estatísticas
  const stats = {
    total: accounts.length,
    active: accounts.filter(acc => acc.is_active).length,
    totalBalance: accounts.reduce((sum, acc) => sum + acc.balance, 0)
  };

  // Filtros únicos
  const uniqueBanks = [...new Set(accounts.map(acc => acc.bank_name))].sort();
  const accountTypes = ['corrente', 'poupanca', 'caixinha'] as const;

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    onFilter?.({ ...filters, search: value });
  };

  const handleTypeFilter = (type: string, checked: boolean) => {
    const currentTypes = filters.account_type || [];
    const newTypes = checked 
      ? [...currentTypes, type as any]
      : currentTypes.filter(t => t !== type);
    
    onFilter?.({ 
      ...filters, 
      account_type: newTypes.length > 0 ? newTypes : undefined 
    });
  };

  const handleBankFilter = (bank: string, checked: boolean) => {
    const currentBanks = filters.bank_name || [];
    const newBanks = checked 
      ? [...currentBanks, bank]
      : currentBanks.filter(b => b !== bank);
    
    onFilter?.({ 
      ...filters, 
      bank_name: newBanks.length > 0 ? newBanks : undefined 
    });
  };

  const handleSort = (field: any) => {
    const newOrder = sort?.sortBy === field && sort.order === 'asc' ? 'desc' : 'asc';
    onSort?.({ sortBy: field, order: newOrder });
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header com estatísticas */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="text-xl">Suas Contas</CardTitle>
              <p className="text-sm text-muted-foreground">
                {stats.active} de {stats.total} contas ativas
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setBalanceVisible(!balanceVisible)}
              >
                {balanceVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
              
              {onAddAccount && (
                <Button onClick={onAddAccount} size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Nova conta
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="pt-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="text-center p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Saldo total</p>
              <p className="text-lg font-semibold">
                {balanceVisible ? formatCurrency(stats.totalBalance) : '••••••'}
              </p>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Contas ativas</p>
              <p className="text-lg font-semibold">{stats.active}</p>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Total de contas</p>
              <p className="text-lg font-semibold">{stats.total}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filtros e busca */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Busca */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome ou banco..."
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="pl-9"
              />
            </div>

            {/* Filtros */}
            <DropdownMenu open={showFilters} onOpenChange={setShowFilters}>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Filter className="mr-2 h-4 w-4" />
                  Filtros
                  {(filters.account_type?.length || filters.bank_name?.length) && (
                    <Badge variant="secondary" className="ml-2 h-5 w-5 p-0 text-xs">
                      {(filters.account_type?.length || 0) + (filters.bank_name?.length || 0)}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                {/* Filtro por tipo */}
                <div className="px-2 py-1.5">
                  <h4 className="text-sm font-medium">Tipo de conta</h4>
                </div>
                {accountTypes.map((type) => (
                  <DropdownMenuCheckboxItem
                    key={type}
                    checked={filters.account_type?.includes(type) || false}
                    onCheckedChange={(checked) => handleTypeFilter(type, checked)}
                  >
                    {ACCOUNT_TYPE_LABELS[type]}
                  </DropdownMenuCheckboxItem>
                ))}
                
                <DropdownMenuSeparator />
                
                {/* Filtro por banco */}
                <div className="px-2 py-1.5">
                  <h4 className="text-sm font-medium">Banco</h4>
                </div>
                {uniqueBanks.slice(0, 8).map((bank) => (
                  <DropdownMenuCheckboxItem
                    key={bank}
                    checked={filters.bank_name?.includes(bank) || false}
                    onCheckedChange={(checked) => handleBankFilter(bank, checked)}
                  >
                    {bank}
                  </DropdownMenuCheckboxItem>
                ))}
                
                {uniqueBanks.length > 8 && (
                  <div className="px-2 py-1 text-xs text-muted-foreground">
                    E mais {uniqueBanks.length - 8} bancos...
                  </div>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Ordenação */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <ArrowUpDown className="mr-2 h-4 w-4" />
                  Ordenar
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleSort('name')}>
                  Nome {sort?.sortBy === 'name' && (sort.order === 'asc' ? '↑' : '↓')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleSort('balance')}>
                  Saldo {sort?.sortBy === 'balance' && (sort.order === 'asc' ? '↑' : '↓')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleSort('bank_name')}>
                  Banco {sort?.sortBy === 'bank_name' && (sort.order === 'asc' ? '↑' : '↓')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleSort('created_at')}>
                  Data de criação {sort?.sortBy === 'created_at' && (sort.order === 'asc' ? '↑' : '↓')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardContent>
      </Card>

      {/* Lista de contas */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-2/3 mb-2" />
                <Skeleton className="h-6 w-1/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : accounts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.map((account) => (
            <AccountCard
              key={account.id}
              account={{
                ...account,
                balance: balanceVisible ? account.balance : 0
              }}
              onEdit={onAccountEdit}
              onDelete={onAccountDelete}
              onViewDetails={onAccountView}
              onToggleStatus={onAccountToggleStatus}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <Wallet className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Nenhuma conta encontrada</h3>
            <p className="text-muted-foreground mb-4">
              {filters.search || filters.account_type?.length || filters.bank_name?.length 
                ? 'Tente ajustar os filtros para encontrar suas contas.'
                : 'Comece criando sua primeira conta bancária.'
              }
            </p>
            {onAddAccount && (
              <Button onClick={onAddAccount}>
                <Plus className="mr-2 h-4 w-4" />
                Criar primeira conta
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}