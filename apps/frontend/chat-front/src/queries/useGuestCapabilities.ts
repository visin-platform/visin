import { useQuery } from '@tanstack/react-query';
import { assistantApi as api } from '../services/assistantApiClient';
import { queryKeys } from './keys';

export interface GuestCapabilities {
  assistant?: { name: string; picture?: string; handle?: string };
  enabled: boolean;
  siteKey: string;
  botCheckRequired?: boolean;
  sessionDailyLimit: number;
  /** Set by an administrator: the first words a visitor reads after "Hi, I'm <name>!", and questions to try. */
  greeting?: string;
  examples?: string[];
}

export const guestChatAvailable = (data: GuestCapabilities | undefined) =>
  data?.enabled === true && (data.botCheckRequired === false || Boolean(data.siteKey));

/** Whether a visitor may ask Vivi, and the limit to tell them. One answer, shared by the page and the chat itself. */
export function useGuestCapabilities() {
  return useQuery({
    queryKey: queryKeys.guestVivi('capabilities'),
    queryFn: () => api<GuestCapabilities>('/guest/capabilities'),
    retry: false,
    staleTime: 60_000
  });
}
