'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AccountForm } from '@/components/accounts/AccountForm';
import { useAccounts } from '@/lib/hooks/useAccounts';
import type { Account, AccountFormData } from '@/lib/types/accounts';

interface EditAccountPageProps {
  params: { id: string };
}

export default function EditAccountPage({ params }: EditAccountPageProps) {
  const router = useRouter();
  const [account, setAccount] = useState<Account | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const { getAccount, updateAccount, updateLoading } = useAccounts();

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

  const handleSubmit = async (data: AccountFormData) => {
    if (!account) return;

    try {
      await updateAccount(account.id, {
        name: data.name,
        bank_name: data.bank_name,
        account_type: data.account_type,
        balance: data.balance,
        yield_rate: data.yield_rate,
        display_color: data.display_color,
      });

      // Redirecionar para a página de detalhes da conta
      router.push(`/painel/accounts/${account.id}`);
    } catch (error) {
      // Error handling is done in the useAccounts hook
      throw error;
    }
  };

  const handleCancel = () => {
    if (account) {
      router.push(`/painel/accounts/${account.id}`);
    } else {
      router.back();
    }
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
        
        <Skeleton className="h-4 w-96" />
        
        <Card className="max-w-4xl">
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent className="space-y-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </CardContent>
        </Card>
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

  return (
    <div className="space-y-6">
      {/* Header */}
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
        
        <div>
          <h1 className="text-2xl font-bold">Editar Conta</h1>
          <p className="text-muted-foreground">
            Atualize as informações de {account.name}
          </p>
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
          <li>
            <button 
              onClick={() => router.push(`/painel/accounts/${account.id}`)}
              className="hover:text-foreground transition-colors"
            >
              {account.name}
            </button>
          </li>
          <li>/</li>
          <li className="text-foreground">Editar</li>
        </ol>
      </nav>

      {/* Formulário */}
      <div className="max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle>Informações da Conta</CardTitle>
          </CardHeader>
          <CardContent>
            <AccountForm
              mode="edit"
              initialData={account}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              isLoading={updateLoading}
            />
          </CardContent>
        </Card>
      </div>

      {/* Avisos importantes */}
      <Card className="max-w-4xl">
        <CardHeader>
          <CardTitle className="text-lg">⚠️ Importantes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-sm text-muted-foreground space-y-2">
            <p>
              <strong>Alteração de saldo:</strong> Modificar o saldo manualmente 
              pode afetar a precisão dos seus relatórios. Use transações para 
              registrar movimentações reais.
            </p>
            
            <p>
              <strong>Mudança de tipo:</strong> Alterar o tipo da conta (corrente, 
              poupança, caixinha) pode afetar como ela é exibida nos relatórios 
              e estatísticas.
            </p>
            
            <p>
              <strong>Taxa de rendimento:</strong> Para caixinhas, a taxa é usada 
              apenas para projeções. Não afeta o saldo real da conta.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}