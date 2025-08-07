'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AccountForm } from '@/components/accounts/AccountForm';
import { useAccounts } from '@/lib/hooks/useAccounts';
import type { AccountFormData } from '@/lib/types/accounts';

export default function NewAccountPage() {
  const router = useRouter();
  const { createAccount, createLoading } = useAccounts();

  const handleSubmit = async (data: AccountFormData) => {
    try {
      const newAccount = await createAccount({
        name: data.name,
        bank_name: data.bank_name,
        account_type: data.account_type,
        balance: data.balance,
        yield_rate: data.yield_rate,
        display_color: data.display_color,
      });

      // Redirecionar para a página de detalhes da conta criada
      router.push(`/painel/accounts/${newAccount.id}`);
    } catch (error) {
      // Error handling is done in the useAccounts hook
      throw error;
    }
  };

  const handleCancel = () => {
    router.back();
  };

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
          <h1 className="text-2xl font-bold">Nova Conta</h1>
          <p className="text-muted-foreground">
            Adicione uma nova conta bancária ou caixinha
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
          <li className="text-foreground">Nova conta</li>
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
              mode="create"
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              isLoading={createLoading}
            />
          </CardContent>
        </Card>
      </div>

      {/* Dicas */}
      <Card className="max-w-4xl">
        <CardHeader>
          <CardTitle className="text-lg">💡 Dicas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-sm text-muted-foreground space-y-2">
            <p>
              <strong>Tipos de conta:</strong>
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>
                <strong>Conta Corrente:</strong> Para movimentações do dia a dia, 
                como salário, gastos e transferências.
              </li>
              <li>
                <strong>Poupança:</strong> Para guardar dinheiro com rendimento básico 
                e liquidez imediata.
              </li>
              <li>
                <strong>Caixinha:</strong> Para metas específicas como reserva de emergência, 
                viagem ou qualquer objetivo financeiro.
              </li>
            </ul>
            
            <p className="pt-2">
              <strong>Cores:</strong> Use cores diferentes para organizar suas contas 
              visualmente. Por exemplo: azul para contas correntes, verde para poupança 
              e laranja para caixinhas.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}