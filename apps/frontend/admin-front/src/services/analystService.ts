import { createAnalystService } from '@visin/frontend-core/analyst';
import { getGlobalConfig } from '../config/ConfigProvider';

/** The analyst's settings, which Admin reaches through admin-service: it forwards them to assistant-service. */
export const analystService = createAnalystService(
  () => `${(getGlobalConfig().ADMIN_PUBLIC_URL || '').replace(/\/$/, '')}/api/admin/vivi`
);
