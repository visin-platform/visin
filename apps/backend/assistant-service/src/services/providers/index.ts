import { anthropic } from './anthropic';
import { openai } from './openai';
import type { ProviderAdapter, ProviderId } from './types';

/** The model providers behind one interface (`ProviderAdapter`), one file each. */
export * from './types';
export { withTiers } from './models';
export { imageContent } from './wire';
export { cacheConversation } from './anthropic';

export const ADAPTERS: Record<ProviderId, ProviderAdapter> = { anthropic, openai };
