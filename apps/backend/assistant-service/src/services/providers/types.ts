import { type ImageInput } from '../imageInput';

/**
 * The assistant providers an administrator can choose between. Each speaks its own request and
 * answer format; everything above this file (the analyst loop, the settings) sees the one shape below.
 * A provider's key is saved by an administrator in the page and kept encrypted (services/keys.ts); it is never
 * read from the environment.
 */
export const PROVIDERS = {
  anthropic: { name: 'Anthropic' },
  openai: { name: 'OpenAI' }
} as const;
export type ProviderId = keyof typeof PROVIDERS;
export const PROVIDER_IDS = Object.keys(PROVIDERS) as [ProviderId, ...ProviderId[]];
export const isProviderId = (value: unknown): value is ProviderId => typeof value === 'string' && value in PROVIDERS;

export const PROVIDER_REPLAY_VERSION = '2';

export interface ProviderFailure {
  status: number;
  type?: string;
  requestId?: string;
  reason?: 'empty_text' | 'signature' | 'tool_exchange';
}
export class ProviderRequestError extends Error {
  constructor(
    message: string,
    readonly diagnostic: ProviderFailure
  ) {
    super(message);
    this.name = 'ProviderRequestError';
  }
}

// One turn is at most ROUNDS requests. Each request's UTF-8 bytes bound its input tokens from above,
// so ROUNDS * (MAX_REQUEST_BYTES + MAX_OUTPUT_TOKENS) stays within the analyst's token reservation.
export const MAX_REQUEST_BYTES = 34000;
/**
 * The same ceiling for a conversation about a paper, whose pages are the evidence and need room to be read: about four
 * dense pages per read, with the previous read still in view. Reserved against the daily limit like any other round.
 */
export const PAPER_REQUEST_BYTES = 80000;
/**
 * The ceiling for a private chat, which carries the research tools. Their definitions and the rules for using them
 * take about 22 KB of a request before a question is asked, so a lookup's results need more room than a shared chat
 * (which has no tools) does, or the oldest are cut to fit while the answer still needs them. Reserved like any other.
 */
export const TOOL_REQUEST_BYTES = 44000;
// Reasoning counts toward the limit on current models, so a small cap leaves little room for the answer.
export const MAX_OUTPUT_TOKENS = 6000;

export interface ToolSpec {
  name: string;
  description?: string;
  schema: unknown;
}
export interface ToolCall {
  id: string;
  name: string;
  input: Record<string, unknown>;
}
export interface ToolOutput {
  id: string;
  content: string;
  isError: boolean;
}
export interface Turn {
  text: string;
  calls: ToolCall[];
  /** Why the model stopped: an answer, a request for tools, the output limit, or a refusal. */
  stop: 'done' | 'length' | 'refused';
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens?: number;
  cacheWriteTokens?: number;
  /** The model's own message, to be sent back as it was when tool results follow. */
  assistant: unknown;
}
/** A plain-language choice for people who do not know model names: the newest of each kind a provider offers. */
export type ModelTier = 'best' | 'balanced' | 'fast';

export interface ProviderModel {
  id: string;
  name: string;
  /** Set on the one model that stands for its kind; the rest are only in the full list. */
  tier?: ModelTier;
}

export interface ProviderAdapter {
  /** Provider-native tool data, kept below application instructions. */
  context(content: string): unknown[];
  send(request: {
    /** The provider's key, resolved when the run started. */
    apiKey: string;
    model: string;
    system: string;
    messages: unknown[];
    tools: ToolSpec[];
    signal: AbortSignal;
    /** The most this request may carry; the usual ceiling when absent. */
    maxRequestBytes?: number;
    maxOutputTokens?: number;
    /**
     * Asks the provider to stream, and is told this turn's text so far as it arrives. The turn returned is the same
     * either way: streaming only lets the text be seen before the turn is over.
     */
    onText?: (text: string) => void;
  }): Promise<Turn>;
  /**
   * The messages that carry tool results back, after the model's own message. Frames a tool returned travel beside
   * the results as image content, in the order the results caption them.
   */
  toolResults(outputs: ToolOutput[], frames?: ImageInput[]): unknown[];
  /** The chat models the key can use, newest first. Null where they cannot be listed. */
  listModels(key: string): Promise<ProviderModel[] | null>;
}
