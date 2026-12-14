import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

/**
 * Se quem esta logado esta em ADMIN_EMAILS (GET /users/permissions).
 *
 * user.role do AuthContext e sempre 'user' desde que o painel admin saiu; a
 * fonte certa e o backend. Serve so para mostrar ou esconder tela: quem
 * protege os dados sao os guards do servidor.
 */
export function useIsAdmin(): { isAdmin: boolean; loading: boolean } {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['user-permissions', user?.id],
    queryFn: () => api.get<{ is_admin: boolean }>('/users/permissions'),
    enabled: !!user,
    staleTime: 1000 * 60 * 10,
  });
  return { isAdmin: !!data?.is_admin, loading: !!user && isLoading };
}
