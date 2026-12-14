import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useImpersonation } from '@/contexts/ImpersonationContext';
import { useToast } from '@/hooks/use-toast';
import { errorMessage } from '@/lib/utils';

export interface Workspace {
  id: string;
  user_id: string;
  name: string;
  ad_spend_tax_percentage: number;
  created_at: string;
  updated_at: string;
}

export function useWorkspaces() {
  const { user } = useAuth();
  const { isImpersonating, target } = useImpersonation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const effectiveUserId = isImpersonating && target ? target.userId : user?.id;
  const impersonationParam = isImpersonating && target ? `?target_user_id=${target.userId}` : '';

  const { data: workspaces = [], isLoading, error } = useQuery<Workspace[], Error>({
    queryKey: ['workspaces', effectiveUserId],
    queryFn: async () => {
      return api.get<Workspace[]>(`/workspaces${impersonationParam}`);
    },
    enabled: !!effectiveUserId,
    staleTime: 5 * 60 * 1000,
  });

  const createWorkspace = useCallback(async (name: string) => {
    try {
      const data = await api.post<Workspace>('/workspaces', { name });
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
      toast({ title: 'Área criada com sucesso' });
      return data || null;
    } catch (err: any) {
      toast({ title: 'Erro ao criar área', description: err.message, variant: 'destructive' });
      return null;
    }
  }, [queryClient, toast]);

  const updateWorkspace = useCallback(async (workspaceId: string, name: string) => {
    try {
      await api.patch(`/workspaces/${workspaceId}`, { name });
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
      return true;
    } catch {
      toast({ title: 'Erro ao atualizar área', variant: 'destructive' });
      return false;
    }
  }, [queryClient, toast]);

  const deleteWorkspace = useCallback(async (workspaceId: string) => {
    try {
      await api.delete(`/workspaces/${workspaceId}`);
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
      toast({ title: 'Área excluída' });
      return true;
    } catch (err) {
      toast({ title: 'Erro ao excluir área', description: errorMessage(err), variant: 'destructive' });
      return false;
    }
  }, [queryClient, toast]);

  /** Cria (ou recria do zero) a área de demonstração com dados fictícios. */
  const createDemoWorkspace = useCallback(async () => {
    try {
      const data = await api.post<Workspace>('/workspaces/demo', {});
      // Espera a lista nova: a área ativa só pode mudar para uma que já está nela.
      await queryClient.invalidateQueries({ queryKey: ['workspaces'] });
      toast({ title: 'Área de demonstração pronta', description: 'Dados fictícios de campanhas, vendas, visitas e mapa de calor.' });
      return data || null;
    } catch (err) {
      toast({ title: 'Erro ao criar a área de demonstração', description: errorMessage(err), variant: 'destructive' });
      return null;
    }
  }, [queryClient, toast]);

  return {
    workspaces,
    isLoading,
    error,
    createWorkspace,
    updateWorkspace,
    deleteWorkspace,
    createDemoWorkspace,
  };
}
