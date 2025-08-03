import { NextRequest } from 'next/server';
import { verifyAuth, createApiResponse, createApiError } from '@/lib/api/auth-middleware';
import { createServiceRoleClient } from '@/lib/supabase/server';
import { z } from 'zod';

const createTransactionSchema = z.object({
  amount: z.number().positive('Valor deve ser positivo'),
  type: z.enum(['receita', 'despesa', 'transferencia']),
  description: z.string().min(1, 'Descrição é obrigatória'),
  transaction_date: z.string().min(1, 'Data é obrigatória'),
  account_id: z.string().uuid().optional(),
  category_id: z.string().uuid().optional(),
});

export async function GET(request: NextRequest) {
  const { user, error: authError } = await verifyAuth(request);
  if (authError || !user) {
    return createApiError('Não autenticado', 401);
  }

  const url = new URL(request.url);
  const limit = parseInt(url.searchParams.get('limit') || '50');
  const page = parseInt(url.searchParams.get('page') || '1');
  const offset = (page - 1) * limit;

  try {
    const supabase = createServiceRoleClient();
    
    // Buscar transações com paginação
    const { data, error, count } = await supabase
      .from('financial.transactions')
      .select('*', { count: 'exact' })
      .eq('user_id', user.id)
      .eq('is_deleted', false)
      .order('transaction_date', { ascending: false })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw new Error(error.message);

    return createApiResponse({
      transactions: data || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
    });
  } catch (error) {
    console.error('Erro ao buscar transações:', error);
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
    const validatedData = createTransactionSchema.parse(body);

    const supabase = createServiceRoleClient();
    const { data, error } = await supabase
      .from('financial.transactions')
      .insert({
        user_id: user.id,
        ...validatedData,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    return createApiResponse(data, 201);
  } catch (error) {
    console.error('Erro ao criar transação:', error);
    
    if (error instanceof z.ZodError) {
        return createApiError(error.issues[0].message, 400);
      }
    
    return createApiError(
      error instanceof Error ? error.message : 'Erro interno do servidor', 
      500
    );
  }
}