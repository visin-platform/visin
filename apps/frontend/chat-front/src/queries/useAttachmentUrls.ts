import { useQuery } from '@tanstack/react-query';
import { attachmentUrls } from '../services/attachmentUrls';
import { queryKeys } from './keys';

/**
 * The signed addresses of a message's files. They last an hour. Not re-signed on a timer: a new address would restart a
 * video or voice message that is playing. One that has run out fails to load, and is signed again then.
 */
export const useAttachmentUrls = (conversationId: string, fileIds: string[]) =>
  useQuery({
    queryKey: queryKeys.chatAttachmentUrls(conversationId, fileIds),
    queryFn: async () => ({ urls: await attachmentUrls(conversationId, fileIds) }),
    staleTime: 45 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1
  });
