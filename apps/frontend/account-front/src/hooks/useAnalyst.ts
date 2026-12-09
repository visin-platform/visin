import { useAnalystCapabilities as useCapabilitiesOf } from '@visin/frontend-core/analyst';
import { analystService } from '../services/analystService';
import { useAuth } from '../contexts/AuthContext';
import { getGlobalConfig } from '../config/ConfigProvider';

/** Whether the assistants are set up here at all: without their address there is nothing to ask. */
export const useChatConfigured = (): boolean => Boolean(getGlobalConfig().ASSISTANT_PUBLIC_URL);

export const useAnalystCapabilities = () => {
  const { user } = useAuth();
  const configured = useChatConfigured();
  return useCapabilitiesOf(analystService, { userId: user?.id, configured });
};

/** Whether to offer the Analyst section: the service says so, and a failed check says no. */
export const useCanConfigureAnalyst = (): boolean => useAnalystCapabilities().data?.canConfigure === true;
