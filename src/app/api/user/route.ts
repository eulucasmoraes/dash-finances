import { NextRequest } from 'next/server';
import { verifyAuth, createApiResponse, createApiError } from '@/lib/api/auth-middleware';
import { createServiceRoleClient, createAuthServerClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  // Tentar auth normal primeiro
  const { user, error: authError } = await verifyAuth(request);
  
  let finalUser = user;
  
  // Se não conseguiu auth via header, tentar via cookies
  if (authError && !user) {
    try {
      const authClient = createAuthServerClient();
      const { data: { user: cookieUser } } = await authClient.auth.getUser();
      finalUser = cookieUser;
    } catch (cookieError) {
      return createApiError('Não autenticado', 401);
    }
  }
  
  if (!finalUser) {
    return createApiError('Não autenticado', 401);
  }

  try {
    const supabase = createServiceRoleClient();
    
    // Buscar perfil e configurações em paralelo
    const [profileResult, settingsResult] = await Promise.all([
      supabase.from('user_profiles').select('*').eq('id', finalUser.id).single(),
      supabase.from('user_settings').select('*').eq('user_id', finalUser.id).single()
    ]);

    const profile = profileResult.error ? null : profileResult.data;
    const settings = settingsResult.error ? null : settingsResult.data;

    return createApiResponse({
      profile,
      settings,
    });
  } catch (error) {
    return createApiError(
      error instanceof Error ? error.message : 'Erro interno do servidor', 
      500
    );
  }
}