import { NextRequest } from 'next/server';
import { verifyAuth, createApiResponse, createApiError } from '@/lib/api/auth-middleware';
import { createServiceRoleClient } from '@/lib/supabase/server';
import { z } from 'zod';

const updateAccountSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').optional(),
  bank_name: z.string().min(1, 'Selecione um banco').optional(),
  account_type: z.enum(['corrente', 'poupanca', 'caixinha']).optional(),
  balance: z.number().min(0, 'Saldo não pode ser negativo').optional(),
  yield_rate: z.number().min(0).max(100).optional(),
  display_color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Cor inválida').optional(),
  is_active: z.boolean().optional(),
}).refine((data) => {
  // Se account_type for caixinha, yield_rate deve estar presente
  if (data.account_type === 'caixinha' && data.yield_rate === undefined) {
    return false;
  }
  return true;
}, {
  message: 'Taxa de rendimento é obrigatória para caixinhas',
  path: ['yield_rate']
});

interface RouteParams {
  params: { id: string };
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  console.log('🔍 [GET /api/accounts/[id]] Iniciando para ID:', params.id);
  
  const { user, error: authError } = await verifyAuth(request);
  console.log('🔑 [GET /api/accounts/[id]] Auth result:', { user: !!user, error: !!authError });
  
  if (authError || !user) {
    console.error('❌ [GET /api/accounts/[id]] Auth failed:', authError);
    return createApiError('Não autenticado', 401);
  }

  try {
    // Validar UUID
    if (!z.string().uuid().safeParse(params.id).success) {
      console.error('❌ [GET /api/accounts/[id]] Invalid UUID:', params.id);
      return createApiError('ID inválido', 400);
    }

    const supabase = createServiceRoleClient();
    
    console.log('📡 [GET /api/accounts/[id]] Calling RPC get_user_account...');
    const { data, error } = await supabase
      .rpc('get_user_account', { 
        p_account_id: params.id,
        p_user_id: user.id 
      });

    console.log('📋 [GET /api/accounts/[id]] RPC result:', { 
      data: !!data, 
      error: !!error, 
      dataLength: data?.length,
      errorMessage: error?.message
    });

    if (error) {
      console.log('⚠️ [GET /api/accounts/[id]] RPC failed, trying fallback...');
      
      // Fallback: buscar todas as contas e filtrar
      const { data: allAccounts, error: fallbackError } = await supabase
        .rpc('get_user_accounts', { user_uuid: user.id });
        
      console.log('📋 [GET /api/accounts/[id]] Fallback result:', { 
        data: !!allAccounts, 
        error: !!fallbackError,
        dataLength: allAccounts?.length 
      });
      
      if (fallbackError) {
        throw new Error(`RPC and fallback failed: ${fallbackError.message}`);
      }
      
      if (!allAccounts) {
        throw new Error('No accounts data returned');
      }
      
      // Encontrar a conta específica
      const specificAccount = allAccounts.find((acc: any) => acc.id === params.id);
      
      if (!specificAccount) {
        console.log('⚠️ [GET /api/accounts/[id]] Account not found in fallback');
        return createApiError('Conta não encontrada', 404);
      }
      
      console.log('✅ [GET /api/accounts/[id]] Account found via fallback');
      return createApiResponse(specificAccount);
    }

    if (!data || data.length === 0) {
      console.log('⚠️ [GET /api/accounts/[id]] No data returned from RPC');
      return createApiError('Conta não encontrada', 404);
    }

    console.log('✅ [GET /api/accounts/[id]] Account found successfully');
    return createApiResponse(data[0]);
  } catch (error) {
    console.error('💥 [GET /api/accounts/[id]] General error:', error);
    return createApiError(
      error instanceof Error ? error.message : 'Erro interno do servidor',
      500
    );
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  const { user, error: authError } = await verifyAuth(request);
  if (authError || !user) {
    return createApiError('Não autenticado', 401);
  }

  try {
    // Validar UUID
    if (!z.string().uuid().safeParse(params.id).success) {
      return createApiError('ID inválido', 400);
    }

    const body = await request.json();
    const validatedData = updateAccountSchema.parse(body);

    const supabase = createServiceRoleClient();

    const { data, error } = await supabase
      .rpc('update_user_account', {
        p_account_id: params.id,
        p_user_id: user.id,
        p_name: validatedData.name || null,
        p_bank_name: validatedData.bank_name || null,
        p_account_type: validatedData.account_type || null,
        p_balance: validatedData.balance !== undefined ? validatedData.balance : null,
        p_yield_rate: validatedData.yield_rate !== undefined ? validatedData.yield_rate : null,
        p_display_color: validatedData.display_color || null,
        p_is_active: validatedData.is_active !== undefined ? validatedData.is_active : null,
      });

    if (error) {
      throw new Error(error.message);
    }

    if (!data || data.length === 0) {
      return createApiError('Conta não encontrada', 404);
    }

    return createApiResponse(data[0]);
  } catch (error) {
    console.error('Erro ao atualizar conta:', error);
    
    if (error instanceof z.ZodError) {
      return createApiError(error.issues[0].message, 400);
    }
    
    return createApiError(
      error instanceof Error ? error.message : 'Erro interno do servidor',
      500
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const { user, error: authError } = await verifyAuth(request);
  if (authError || !user) {
    return createApiError('Não autenticado', 401);
  }

  try {
    // Validar UUID
    if (!z.string().uuid().safeParse(params.id).success) {
      return createApiError('ID inválido', 400);
    }

    const supabase = createServiceRoleClient();

    const { data, error } = await supabase
      .rpc('delete_user_account', {
        p_account_id: params.id,
        p_user_id: user.id,
      });

    if (error) {
      throw new Error(error.message);
    }

    return createApiResponse({ message: 'Conta excluída com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir conta:', error);
    return createApiError(
      error instanceof Error ? error.message : 'Erro interno do servidor',
      500
    );
  }
}