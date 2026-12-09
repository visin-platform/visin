import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import { projectService } from '../services/projectService';
import { queryKeys } from './keys';

export function useProjectGroups(enabled = true) {
  const { user } = useAuth();
  return useQuery({
    queryKey: queryKeys.projectGroups(user?.id),
    queryFn: projectService.getGroups,
    enabled: enabled && Boolean(user)
  });
}
