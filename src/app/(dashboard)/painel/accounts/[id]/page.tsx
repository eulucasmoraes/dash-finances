'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Edit2, 
  Trash2, 
  Plus,
  TrendingUp,
  Calendar,
  MoreVertical,
  Download,
  Share2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils/currency';
import { getBankByName, ACCOUNT_TYPE_LABELS, ACCOUNT_TYPE_ICONS } from '@/lib/utils/banks';
import { AccountBalance } from '@/components/accounts/AccountBalance';
import { DeleteAccountDialog } from '@/components/accounts/DeleteAccountDialog';
import { useAccounts } from '@/lib/hooks/useAccounts';
import type { Account } from '@/lib/types/accounts';

interface AccountDetailsPageProps {
  params: { id: string };
}

export default function AccountDetailsPage({ params }: AccountDetailsPageProps) {
  const router = useRouter();
  const [account, setAccount] = useState<Account | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  
  const { getAccount, deleteAccount, deleteLoading } = useAccounts();

  useEffect(() => {
    const loadAccount = async () => {
      try {
        setIsLoading(true);
        const accountData = await getAccount(params.id);
        setAccount(accountData);
      } catch (error) {
        console.error('Error loading account:', error);
        // Redirecionar para 404 ou lista de contas
        router.push('/painel/accounts');
      } finally {
        setIsLoading(false);
      }
    };

    if (params.id) {
      loadAccount();
    }
  }, [params.id, getAccount, router]);

  const handleEdit = () => {
    if (account) {
      router.push(`/painel/accounts/${account.id}/edit`);
    }
  };

  const handleDelete = async () => {
    if (account) {
      try {
        await deleteAccount(account.id);
        router.push('/painel/accounts');
      } catch (error) {
        // Error handling is done in the hook
      }
    }
    setShowDeleteDialog(false);
  };

  const handleAddTransaction = () => {
    // Quando implementar transações
    router.push(`/painel/transactions/new?account=${params.id}`);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-9 w-20" />
          <div>
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-4 w-64" />
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-20 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-32" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-32 w-full" />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (!account) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold mb-2">Conta não encontrada</h2>
        <p className="text-muted-foreground mb-4">
          A conta que você está procurando não existe ou foi removida.
        </p>
        <Button onClick={() => router.push('/painel/accounts')}>
          Voltar para contas
        </Button>
      </div>
    );
  }

  const bank = getBankByName(account.bank_name);
  const IconComponent = ACCOUNT_TYPE_ICONS[account.account_type];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
          
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: `${account.display_color}20` }}
            >
              <IconComponent 
                className="w-6 h-6" 
                style={{ color: account.display_color }} 
              />
            </div>
            <div>
              <h1 className="text-2xl font-bold">{account.name}</h1>
              <div className="flex items-center gap-2">
                <p className="text-muted-foreground">{account.bank_name}</p>
                <Badge variant="secondary">
                  {ACCOUNT_TYPE_LABELS[account.account_type]}
                </Badge>
                {!account.is_active && (
                  <Badge variant="outline" className="text-muted-foreground">
                    Inativa
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button onClick={handleAddTransaction} size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Nova transação
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleEdit}>
                <Edit2 className="mr-2 h-4 w-4" />
                Editar conta
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Download className="mr-2 h-4 w-4" />
                Exportar dados
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Share2 className="mr-2 h-4 w-4" />
                Compartilhar
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={() => setShowDeleteDialog(true)}
                className="text-red-600 focus:text-red-600"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Excluir conta
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Breadcrumb */}
      <nav className="text-sm text-muted-foreground">
        <ol className="flex items-center space-x-2">
          <li>
            <button 
              onClick={() => router.push('/painel')}
              className="hover:text-foreground transition-colors"
            >
              Dashboard
            </button>
          </li>
          <li>/</li>
          <li>
            <button 
              onClick={() => router.push('/painel/accounts')}
              className="hover:text-foreground transition-colors"
            >
              Contas
            </button>
          </li>
          <li>/</li>
          <li className="text-foreground">{account.name}</li>
        </ol>
      </nav>

      {/* Conteúdo principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Coluna principal */}
        <div className="lg:col-span-2 space-y-6">
          {/* Saldo atual */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Saldo Atual
              </CardTitle>
            </CardHeader>
            <CardContent>
              <AccountBalance 
                account={account} 
                size="lg" 
                showYield={true}
              />
              
              {account.account_type === 'caixinha' && account.yield_rate && (
                <div className="mt-4 p-4 bg-muted rounded-lg">
                  <h4 className="font-medium mb-2">Projeção de Rendimento</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Em 6 meses:</p>
                      <p className="font-medium">
                        {formatCurrency(account.balance * (1 + account.yield_rate / 200))}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Em 1 ano:</p>
                      <p className="font-medium">
                        {formatCurrency(account.balance * (1 + account.yield_rate / 100))}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Gráfico de evolução (placeholder) */}
          <Card>
            <CardHeader>
              <CardTitle>Evolução do Saldo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Gráfico de evolução será implementado</p>
                  <p className="text-sm">quando o histórico de transações estiver disponível</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Últimas transações (placeholder) */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Últimas Transações</CardTitle>
                <Button variant="outline" size="sm">
                  Ver todas
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <Plus className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="font-medium mb-2">Nenhuma transação ainda</p>
                <p className="text-sm mb-4">
                  Adicione sua primeira transação para começar o histórico
                </p>
                <Button onClick={handleAddTransaction} size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Nova transação
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Informações da conta */}
          <Card>
            <CardHeader>
              <CardTitle>Informações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Banco</label>
                <div className="flex items-center gap-2 mt-1">
                  {bank && (
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: bank.color }}
                    />
                  )}
                  <span>{account.bank_name}</span>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-muted-foreground">Tipo</label>
                <p className="mt-1">{ACCOUNT_TYPE_LABELS[account.account_type]}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-muted-foreground">Status</label>
                <p className="mt-1">
                  {account.is_active ? (
                    <Badge variant="default" className="bg-green-100 text-green-800">
                      Ativa
                    </Badge>
                  ) : (
                    <Badge variant="secondary">
                      Inativa
                    </Badge>
                  )}
                </p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-muted-foreground">Criada em</label>
                <p className="mt-1">
                  {new Date(account.created_at).toLocaleDateString('pt-BR')}
                </p>
              </div>
              
              {account.yield_rate && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Rendimento</label>
                  <p className="mt-1">{account.yield_rate.toFixed(2)}% a.a.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Ações rápidas */}
          <Card>
            <CardHeader>
              <CardTitle>Ações Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button onClick={handleAddTransaction} className="w-full" size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Nova transação
              </Button>
              <Button onClick={handleEdit} variant="outline" className="w-full" size="sm">
                <Edit2 className="mr-2 h-4 w-4" />
                Editar conta
              </Button>
              <Button variant="outline" className="w-full" size="sm">
                <Download className="mr-2 h-4 w-4" />
                Exportar dados
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Dialog de confirmação de exclusão */}
      <DeleteAccountDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        account={account}
        onConfirm={handleDelete}
        isLoading={deleteLoading}
      />
    </div>
  );
}