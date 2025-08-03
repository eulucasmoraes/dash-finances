import { NextRequest } from 'next/server';
import { createAuthServerClient } from '@/lib/supabase/server';

export async function verifyAuth(request: NextRequest) {
  try {
    const supabase = createAuthServerClient();
    
    // Verificar se existe token no header Authorization
    const authorization = request.headers.get('authorization');
    if (!authorization) {
      return { user: null, error: 'Token de autorização não fornecido' };
    }

    const token = authorization.replace('Bearer ', '');
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      return { user: null, error: 'Token inválido ou expirado' };
    }

    return { user, error: null };
  } catch (error) {
    return { user: null, error: 'Erro de autenticação' };
  }
}

export function createApiResponse(data: any, status = 200) {
  return Response.json(data, { status });
}

export function createApiError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}