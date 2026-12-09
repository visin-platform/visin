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

const OPENAI_URL = 'https://api.openai.com/v1';

interface OpenAiToolCall {
  id: string;
  type: string;
  function: { name: string; arguments: string };
}

/**
 * OpenAI's list has every model it serves: embeddings, speech, images, moderation. It does not say which
 * answer chat requests, so the others are recognised by name; one that slips through fails with the
 * provider's own message when a question is asked.
 */
const OPENAI_CHAT = /^(gpt-|chatgpt-|o\d)/;
const OPENAI_OTHER = /(audio|realtime|transcribe|tts|image|embedding|moderation|search|instruct|codex|davinci|babbage)/;

interface OpenAiResult {
  choices?: {
    finish_reason?: string;
    message?: { content?: string | null; refusal?: string | null; tool_calls?: OpenAiToolCall[] };
  }[];
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    prompt_tokens_details?: { cached_tokens?: number; cache_write_tokens?: number };
  };
}

/** Reads a streamed completion into the shape the non-streaming API answers with, telling `onText` as text arrives. */
async function readOpenAiStream(response: Response, onText: (text: string) => void): Promise<OpenAiResult> {
  let content = '';
  let refusal = '';
  let finish: string | undefined;
  let usage: OpenAiResult['usage'];
  const calls: OpenAiToolCall[] = [];
  for await (const { data } of serverEvents(response)) {
    if (data.trim() === '[DONE]') break;
    const chunk = eventData(data) as {
      usage?: OpenAiResult['usage'];
      error?: unknown;
      choices?: {
        finish_reason?: string | null;
        delta?: {
          content?: string | null;
          refusal?: string | null;
          tool_calls?: {
            index?: number;
            id?: string;
            type?: string;
            function?: { name?: string; arguments?: string };
          }[];
        };
      }[];
    };
    if (chunk.error) throw new Error('The assistant provider reported an error. Try again later.');
    if (chunk.usage) usage = chunk.usage;
    const choice = chunk.choices?.[0];
    if (!choice) continue;
    if (choice.finish_reason) finish = choice.finish_reason;
    const delta = choice.delta;
    if (delta?.content) {
      content += delta.content;
      onText(content);
    }
    if (delta?.refusal) refusal += delta.refusal;
    for (const piece of delta?.tool_calls ?? []) {
      const at = piece.index ?? calls.length;
      const call = (calls[at] ??= { id: '', type: 'function', function: { name: '', arguments: '' } });
      if (piece.id) call.id = piece.id;
      if (piece.type) call.type = piece.type;
      if (piece.function?.name) call.function.name += piece.function.name;
      if (piece.function?.arguments) call.function.arguments += piece.function.arguments;
    }
  }
  return {
    choices: [
      {
        finish_reason: finish,
        message: {
          content: content || null,
          refusal: refusal || null,
          ...(calls.length ? { tool_calls: calls.filter(Boolean) } : {})
        }
      }
    ],
    usage
  };
}

export const openai: ProviderAdapter = {
  context(content) {
    return [
      {
        role: 'assistant',
        content: null,
        tool_calls: [
          { id: 'visin_context', type: 'function', function: { name: 'get_screen_context', arguments: '{}' } }
        ]
      },
      ...this.toolResults([{ id: 'visin_context', content, isError: false }])
    ];
  },
  async send({ apiKey, model, system, messages, tools, signal, onText, maxRequestBytes, maxOutputTokens }) {
    const payload = withinLimit(
      JSON.stringify({
        model,
        max_completion_tokens: maxOutputTokens ?? MAX_OUTPUT_TOKENS,
        // Usage comes in the last chunk only when asked for: without it a streamed answer would have no cost.
        ...(onText ? { stream: true, stream_options: { include_usage: true } } : {}),
        messages: [{ role: 'system', content: system }, ...messages],
        ...(tools.length
          ? {
              tools: tools.map((tool) => ({
                type: 'function',
                function: { name: tool.name, description: tool.description, parameters: tool.schema }
              }))
            }
          : {})
      }),
      maxRequestBytes
    );
    const response = await fetchWithTimeout(`${OPENAI_URL}/chat/completions`, {
      method: 'POST',
      serviceName: 'assistant-provider',
      timeoutMs: 60000,
      streamBody: Boolean(onText),
      signal,
      headers: { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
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
    const result = onText ? await readOpenAiStream(response, onText) : ((await response.json()) as OpenAiResult);
    const choice = result.choices?.[0];
    const message = choice?.message;
    if (!message) throw new Error('The assistant returned no answer');
    const toolCalls = (message.tool_calls ?? []).filter((call) => call.type === 'function');
    return {
      text: (message.content ?? '').trim(),
      calls: toolCalls.map((call) => ({
        id: call.id,
        name: call.function.name,
        input: parseArguments(call.function.arguments)
      })),
      stop:
        message.refusal || choice?.finish_reason === 'content_filter'
          ? 'refused'
          : choice?.finish_reason === 'length'
            ? 'length'
            : 'done',
      inputTokens: tokenCount(result.usage?.prompt_tokens),
      cacheReadTokens: tokenCount(result.usage?.prompt_tokens_details?.cached_tokens ?? 0),
      cacheWriteTokens: tokenCount(result.usage?.prompt_tokens_details?.cache_write_tokens ?? 0),
      outputTokens: tokenCount(result.usage?.completion_tokens),
      assistant: {
        role: 'assistant',
        content: message.content ?? null,
        ...(toolCalls.length ? { tool_calls: toolCalls } : {})
      }
    };
  },
  // The API has no error flag on a tool's answer, so a failure says so in its text.
  toolResults: (outputs, frames = []) => [
    ...outputs.map((output) => ({
      role: 'tool',
      tool_call_id: output.id,
      content: output.isError ? `Error: ${output.content}` : output.content
    })),
    // A tool message carries text only, so the frames follow in a message of their own.
    ...(frames.length ? [{ role: 'user', content: imageContent('openai', FRAMES_NOTE, frames) }] : [])
  ],
  async listModels(key) {
    const response = await fetchWithTimeout(`${OPENAI_URL}/models`, {
      timeoutMs: 10000,
      serviceName: 'assistant-provider',
      headers: { authorization: `Bearer ${key}` }
    });
    if (!response.ok) return null;
    const body = (await response.json()) as { data?: { id?: unknown; created?: unknown }[] };
    return (body.data ?? [])
      .filter((model): model is { id: string; created?: unknown } => typeof model.id === 'string')
      .filter((model) => OPENAI_CHAT.test(model.id) && !OPENAI_OTHER.test(model.id))
      .sort((a, b) => (Number(b.created) || 0) - (Number(a.created) || 0))
      .map((model) => ({ id: model.id, name: model.id }));
  }
};
