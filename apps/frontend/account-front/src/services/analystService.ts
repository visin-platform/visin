import { createAnalystService } from '@visin/frontend-core/analyst';
import { getGlobalConfig } from '../config/ConfigProvider';

/**
 * The analyst's settings live on assistant-service, a separate origin from auth-service. The session rides the shared
 * `access_token` cookie, and assistant-service checks the administrator role itself on every call.
 */
export const analystService = createAnalystService(
  () => `${(getGlobalConfig().ASSISTANT_PUBLIC_URL || '').replace(/\/$/, '')}/api/assistant`
);
