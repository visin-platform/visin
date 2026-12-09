import { fetchWithTimeout } from '@visin/backend-core';
import { MAX_OUTPUT_TOKENS, type ProviderAdapter } from './types';
import {
  eventData,
  FRAMES_NOTE,
  imageContent,
  logRefusal,
  parseArguments,
  serverEvents,
  tokenCount,
  unavailable,
  withinLimit
} from './wire';

const ANTHROPIC_URL = 'https://api.anthropic.com/v1';
const ANTHROPIC_VERSION = '2026-10-21';

interface AnthropicBlock {
  type: string;
  text?: string;
  thinking?: string;
  signature?: string;
  id?: string;
  name?: string;
  input?: Record<string, unknown>;
}

interface AnthropicResult {
  content: AnthropicBlock[];
  stop_reason: string;
  usage: {
    input_tokens: number;
    output_tokens: number;
    cache_read_input_tokens?: number;
    cache_creation_input_tokens?: number;
  };
}

/** Reads a streamed message into the shape the non-streaming API answers with, telling `onText` as text arrives. */
async function readAnthropicStream(response: Response, onText: (text: string) => void): Promise<AnthropicResult> {
  const content: AnthropicBlock[] = [];
  const partial: string[] = [];
  const usage: Partial<AnthropicResult['usage']> = {};
  let stop = '';
  const shown = () =>
    content
      .filter((block) => block.type === 'text')
      .map((block) => block.text || '')
      .join('\n');
  const addUsage = (found: unknown) => {
    const u = (found ?? {}) as Record<string, unknown>;
    for (const key of [
      'input_tokens',
      'output_tokens',
      'cache_read_input_tokens',
      'cache_creation_input_tokens'
    ] as const)
      if (typeof u[key] === 'number') usage[key] = u[key];
  };
  for await (const { event, data } of serverEvents(response)) {
    if (event === 'ping') continue;
    const payload = eventData(data);
    const index = typeof payload.index === 'number' ? payload.index : -1;
    switch (payload.type) {
      case 'message_start':
        addUsage((payload.message as { usage?: unknown } | undefined)?.usage);
        break;
      case 'content_block_start': {
        const block = { ...(payload.content_block as AnthropicBlock) };
        if (block.type === 'text') block.text = block.text ?? '';
        if (block.type === 'tool_use') block.input = {};
        content[index] = block;
        partial[index] = '';
        break;
      }
      case 'content_block_delta': {
        const delta = payload.delta as
          { type?: string; text?: string; partial_json?: string; thinking?: string; signature?: string } | undefined;
        const block = content[index];
        if (!block || !delta) break;
        if (delta.type === 'text_delta') {
          block.text = (block.text ?? '') + (delta.text ?? '');
          onText(shown());
        } else if (delta.type === 'thinking_delta') block.thinking = (block.thinking ?? '') + (delta.thinking ?? '');
        else if (delta.type === 'signature_delta') block.signature = (block.signature ?? '') + (delta.signature ?? '');
        else if (delta.type === 'input_json_delta')
          partial[index] = (partial[index] ?? '') + (delta.partial_json ?? '');
        break;
      }
      case 'content_block_stop': {
        const block = content[index];
        // A tool's input arrives as pieces of JSON and means something only whole.
        if (block?.type === 'tool_use') block.input = partial[index]?.trim() ? parseArguments(partial[index]!) : {};
        break;
      }
      case 'message_delta':
        stop = ((payload.delta as { stop_reason?: string } | undefined)?.stop_reason ?? stop) || '';
        addUsage(payload.usage);
        break;
      case 'error':
        throw new Error('The assistant provider reported an error. Try again later.');
    }
  }
  return {
    // The turn is sent back to the provider with the tool results, which refuses a text block with nothing in it. A
    // stream can open one and go straight to a tool call, where a whole answer would never have contained it.
    content: replayableAnthropicBlocks(content),
    stop_reason: stop,
    usage: usage as AnthropicResult['usage']
  };
}

/** Empty streamed text blocks are not valid when replayed alongside tool results. Signed blocks stay intact. */
const replayableAnthropicBlocks = (blocks: AnthropicBlock[]) =>
  blocks.filter((block) => Boolean(block) && !(block.type === 'text' && !block.text?.trim()));

/**
 * Marks the end of the conversation as a cache point when the turn can read results. An analysis sends the same
 * growing conversation once per round of reading, so without it every round pays full price again for every result
 * read so far; with it, a round reads the earlier ones at a tenth and writes only what the last round added. The
 * mark is put on a copy: one left on a stored message would stay there, and a request may carry four at most.
 */
export function cacheConversation(messages: unknown[], reading: boolean): unknown[] {
  const last = messages.at(-1) as { role?: string; content?: unknown } | undefined;
  if (!reading || !last) return messages;
  const blocks: Record<string, unknown>[] =
    typeof last.content === 'string'
      ? [{ type: 'text', text: last.content }]
      : Array.isArray(last.content)
        ? (last.content as Record<string, unknown>[])
        : [];
  if (!blocks.length) return messages;
  const marked = [...blocks.slice(0, -1), { ...blocks.at(-1), cache_control: { type: 'ephemeral', ttl: '5m' } }];
  return [...messages.slice(0, -1), { ...last, content: marked }];
}

export const anthropic: ProviderAdapter = {
  context(content) {
    return [
      { role: 'user', content: 'Read the application context for the next question.' },
      {
        role: 'assistant',
        content: [{ type: 'tool_use', id: 'visin_context', name: 'get_screen_context', input: {} }]
      },
      ...this.toolResults([{ id: 'visin_context', content, isError: false }])
    ];
  },
  async send({ apiKey, model, system, messages, tools, signal, onText, maxRequestBytes, maxOutputTokens }) {
    const payload = withinLimit(
      JSON.stringify({
        model,
        max_tokens: maxOutputTokens ?? MAX_OUTPUT_TOKENS,
        ...(onText ? { stream: true } : {}),
        system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral', ttl: '5m' } }],
        messages: cacheConversation(
          messages.flatMap((message) => {
            const turn = message as { role?: string; content?: AnthropicBlock[] };
            if (turn.role !== 'assistant' || !Array.isArray(turn.content)) return [message];
            const content = replayableAnthropicBlocks(turn.content);
            return content.length ? [{ ...turn, content }] : [];
          }),
          tools.length > 0
        ),
        ...(tools.length
          ? {
              tools: tools.map((tool) => ({
                name: tool.name,
                description: tool.description,
                input_schema: tool.schema
              }))
            }
          : {})
      }),
      maxRequestBytes
    );
    const response = await fetchWithTimeout(`${ANTHROPIC_URL}/messages`, {
      method: 'POST',
      serviceName: 'assistant-provider',
      timeoutMs: 60000,
      // A stream is read at the provider's pace; `serverEvents` bounds a stalled one.
      streamBody: Boolean(onText),
      signal,
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': ANTHROPIC_VERSION
      },
      body: payload
    });
    const refusal = !response.ok ? await logRefusal(response) : undefined;
    if (!response.ok)
      throw unavailable(
        response.status,
        messages.some((message) => {
          const content = (message as { content?: { type?: string }[] }).content;
          return (
            Array.isArray(content) && content.some((block) => block.type === 'image' || block.type === 'image_url')
          );
        }),
        refusal
      );
    const result = onText ? await readAnthropicStream(response, onText) : ((await response.json()) as AnthropicResult);
    return {
      text: result.content
        .filter((block) => block.type === 'text')
        .map((block) => block.text || '')
        .join('\n')
        .trim(),
      calls: result.content
        .filter((block) => block.type === 'tool_use')
        .map((block) => ({ id: block.id || '', name: block.name || '', input: block.input || {} })),
      stop: result.stop_reason === 'refusal' ? 'refused' : result.stop_reason === 'max_tokens' ? 'length' : 'done',
      inputTokens:
        tokenCount(result.usage.input_tokens) +
        tokenCount(result.usage.cache_read_input_tokens ?? 0) +
        tokenCount(result.usage.cache_creation_input_tokens ?? 0),
      cacheReadTokens: tokenCount(result.usage.cache_read_input_tokens ?? 0),
      cacheWriteTokens: tokenCount(result.usage.cache_creation_input_tokens ?? 0),
      outputTokens: tokenCount(result.usage.output_tokens),
      assistant: { role: 'assistant', content: replayableAnthropicBlocks(result.content) }
    };
  },
  toolResults: (outputs, frames = []) => [
    {
      role: 'user',
      content: [
        ...outputs.map((output) => ({
          type: 'tool_result',
          tool_use_id: output.id,
          content: output.content,
          is_error: output.isError
        })),
        ...(frames.length ? imageContent('anthropic', FRAMES_NOTE, frames) : [])
      ]
    }
  ],
  async listModels(key) {
    const response = await fetchWithTimeout(`${ANTHROPIC_URL}/models?limit=1000`, {
      timeoutMs: 10000,
      serviceName: 'assistant-provider',
      headers: { 'x-api-key': key, 'anthropic-version': ANTHROPIC_VERSION }
    });
    if (!response.ok) return null;
    const body = (await response.json()) as { data?: { id?: unknown; display_name?: unknown }[] };
    // The list is newest first already.
    return (body.data ?? [])
      .filter((model): model is { id: string; display_name?: unknown } => typeof model.id === 'string')
      .filter((model) => model.id.startsWith('claude-'))
      .map((model) => ({ id: model.id, name: typeof model.display_name === 'string' ? model.display_name : model.id }));
  }
};
