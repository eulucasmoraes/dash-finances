'use client';

import { useState, useCallback } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { toast } from 'sonner';

interface UseApiOptions {
  showSuccessToast?: boolean;
  showErrorToast?: boolean;
  successMessage?: string;
}

export function useApi<T = any>(url: string, options: UseApiOptions = {}) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClientComponentClient();

  const {
    showSuccessToast = false,
    showErrorToast = true,
    successMessage = 'Operação realizada com sucesso!',
  } = options;

  const execute = useCallback(async (config: RequestInit = {}) => {
    setLoading(true);
    setError(null);

    try {
      // Obter token de autenticação
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.access_token) {
        throw new Error('Usuário não autenticado');
      }

      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
          ...config.headers,
        },
        ...config,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erro na requisição');
      }

      setData(result);
      
      if (showSuccessToast) {
        toast.success(successMessage);
      }

      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      
      if (showErrorToast) {
        toast.error(errorMessage);
      }
      
      throw err;
    } finally {
      setLoading(false);
    }
  }, [url, showSuccessToast, showErrorToast, successMessage, supabase]);

  const get = useCallback(() => execute({ method: 'GET' }), [execute]);
  
  const post = useCallback((data: any) => 
    execute({ 
      method: 'POST', 
      body: JSON.stringify(data) 
    }), [execute]);

  const put = useCallback((data: any) => 
    execute({ 
      method: 'PUT', 
      body: JSON.stringify(data) 
    }), [execute]);

  const del = useCallback(() => execute({ method: 'DELETE' }), [execute]);

  return {
    data,
    loading,
    error,
    execute,
    get,
    post,
    put,
    delete: del,
  };
}