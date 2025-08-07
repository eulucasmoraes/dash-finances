import { NextRequest } from 'next/server';
import { verifyAuth, createApiResponse, createApiError } from '@/lib/api/auth-middleware';
import { createServiceRoleClient } from '@/lib/supabase/server';
import { z } from 'zod';

const createAccountSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  bank_name: z.string().min(1, 'Selecione um banco'),
  account_type: z.enum(['corrente', 'poupanca', 'caixinha']),
  balance: z.number().min(0, 'Saldo não pode ser negativo').default(0),
  yield_rate: z.number().min(0).max(100).optional(),
  display_color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Cor inválida').default('#3B82F6'),
}).refine((data) => {
  // Se for caixinha, yield_rate é obrigatório
  if (data.account_type === 'caixinha' && !data.yield_rate) {
    return false;
  }
  return true;
}, {
  message: 'Taxa de rendimento é obrigatória para caixinhas',
  path: ['yield_rate']
});

export async function GET(request: NextRequest) {
  console.log('🔍 [GET /api/accounts] Iniciando...');
  
  const { user, error: authError } = await verifyAuth(request);
  console.log('🔑 [GET /api/accounts] Auth result:', { user: !!user, userEmail: user?.email, error: !!authError });
  
  if (authError || !user) {
    console.error('❌ [GET /api/accounts] Auth failed:', authError);
    return createApiError('Não autenticado', 401);
  }

  try {
    console.log('📡 [GET /api/accounts] Criando cliente Supabase...');
    const supabase = createServiceRoleClient();
    
    console.log('📋 [GET /api/accounts] Chamando RPC get_user_accounts com user_uuid:', user.id);
    const { data, error } = await supabase
      .rpc('get_user_accounts', { user_uuid: user.id });

    console.log('📋 [GET /api/accounts] RPC result:', { 
      data: !!data, 
      error: !!error, 
      dataLength: data?.length,
      errorMessage: error?.message,
      actualData: data 
    });

    if (error) {
      console.error('❌ [GET /api/accounts] RPC error:', error);
      throw new Error(error.message);
    }

    console.log('✅ [GET /api/accounts] Retornando dados:', data?.length || 0, 'contas');
    return createApiResponse(data || []);
  } catch (error) {
    console.error('💥 [GET /api/accounts] Erro geral:', error);
    return createApiError(
      error instanceof Error ? error.message : 'Erro interno do servidor', 
      500
    );
  }
}

export async function POST(request: NextRequest) {
  const { user, error: authError } = await verifyAuth(request);
  if (authError || !user) {
    return createApiError('Não autenticado', 401);
  }

  try {
    const body = await request.json();
    const validatedData = createAccountSchema.parse(body);

    const supabase = createServiceRoleClient();
    
    const { data, error } = await supabase
      .rpc('create_user_account', {
        p_user_id: user.id,
        p_name: validatedData.name,
        p_bank_name: validatedData.bank_name,
        p_account_type: validatedData.account_type,
        p_balance: validatedData.balance,
        p_yield_rate: validatedData.yield_rate || null,
        p_display_color: validatedData.display_color,
      });

    if (error) {
      throw new Error(error.message || 'Erro ao inserir conta');
    }

    if (!data || data.length === 0) {
      throw new Error('Erro ao criar conta - nenhum dado retornado');
    }

    return createApiResponse(data[0], 201);
  } catch (error) {
    console.error('Erro ao criar conta:', error);
    
    if (error instanceof z.ZodError) {
      return createApiError(error.issues[0].message, 400);
    }
    
    return createApiError(
      error instanceof Error ? error.message : 'Erro interno do servidor', 
      500
    );
  }
}