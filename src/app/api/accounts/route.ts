import { NextRequest } from 'next/server';
import { verifyAuth, createApiResponse, createApiError } from '@/lib/api/auth-middleware';
import { createServiceRoleClient } from '@/lib/supabase/server';
import { z } from 'zod';

const createAccountSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  bank_name: z.string().min(1, 'Nome do banco é obrigatório'),
  account_type: z.enum(['corrente', 'poupanca', 'caixinha']),
  balance: z.number().default(0),
  display_color: z.string().default('#3B82F6'),
});

export async function GET(request: NextRequest) {
  const { user, error: authError } = await verifyAuth(request);
  if (authError || !user) {
    return createApiError('Não autenticado', 401);
  }

  try {
    const supabase = createServiceRoleClient();
    const { data, error } = await supabase
      .rpc('get_user_accounts', { user_uuid: user.id });

    if (error) throw new Error(error.message);

    return createApiResponse(data || []);
  } catch (error) {
    console.error('Erro ao buscar contas:', error);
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
      .from('financial.accounts')
      .insert({
        user_id: user.id,
        ...validatedData,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    return createApiResponse(data, 201);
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