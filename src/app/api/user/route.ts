import { NextRequest } from 'next/server';
import { verifyAuth, createApiResponse, createApiError } from '@/lib/api/auth-middleware';
import { createServiceRoleClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const { user, error: authError } = await verifyAuth(request);
  if (authError || !user) {
    return createApiError('Não autenticado', 401);
  }

  try {
    const supabase = createServiceRoleClient();
    
    // Buscar perfil e configurações em paralelo
    const [profileResult, settingsResult] = await Promise.all([
      supabase.from('user_profiles').select('*').eq('id', user.id).single(),
      supabase.from('user_settings').select('*').eq('user_id', user.id).single()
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