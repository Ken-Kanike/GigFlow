import { z } from 'zod';

import type { AiProvider } from '../domain/ai-provider';
import type { ChatClient, ChatMessage } from '../domain/chat-client';
import { BUSY, checkAiKey, createKeyRotation } from './ai-request';
import { readRecording } from './read-recording';
import { TRANSCRIPTION } from './transcription';

/** Groq and Gemini both offer the OpenAI chat format, so one client serves both. */
const BASE_URLS: Record<AiProvider, string> = {
  groq: 'https://api.groq.com/openai/v1',
  gemini: 'https://generativelanguage.googleapis.com/v1beta/openai',
};

/** Models with a free plan, preferred first. The next one is used when one is busy or retired. */
const MODELS: Record<AiProvider, readonly string[]> = {
  groq: ['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3.8-27b'],
  gemini: ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-flash-latest'],
};

const replySchema = z.object({
  choices: z
    .array(
      z.object({
        message: z.object({
          content: z.string().nullish(),
          tool_calls: z
            .array(
              z.looseObject({
                id: z.string(),
                function: z.looseObject({ name: z.string(), arguments: z.string() }),
              }),
            )
            .nullish(),
        }),
      }),
    )
    .min(1),
});

function toWireMessage(message: ChatMessage): unknown {
  if (message.role === 'toolRequest') return message.raw;
  if (message.role === 'toolResult') {
    return { role: 'tool', tool_call_id: message.callId, content: message.content };
  }
  return message;
}

/** An answer in an unknown format is a problem of the service, not of the user. */
function parse<T>(read: () => T): T {
  try {
    return read();
  } catch {
    throw BUSY;
  }
}

function readReply(body: string) {
  const message = replySchema.parse(JSON.parse(body)).choices[0]?.message;
  const toolCalls = message?.tool_calls ?? [];
  return {
    text: message?.content?.trim() ?? '',
    toolCalls: toolCalls.map((call) => ({
      id: call.id,
      name: call.function.name,
      arguments: call.function.arguments,
    })),
    raw: { role: 'assistant', content: message?.content ?? null, tool_calls: toolCalls },
  };
}

export function createOpenAiCompatibleClient(now: () => number = Date.now): ChatClient {
  const sendWithRotation = createKeyRotation(now);

  return {
    async complete({ provider, keys, messages, tools, signal }) {
      const body = await sendWithRotation({
        models: MODELS[provider],
        keys,
        signal,
        build: (model, key) => ({
          url: `${BASE_URLS[provider]}/chat/completions`,
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
          body: JSON.stringify({
            model,
            messages: messages.map(toWireMessage),
            tools: tools.map((tool) => ({ type: 'function', function: tool })),
            ...(model.includes('gpt-oss') ? { reasoning_effort: 'low' } : {}),
          }),
        }),
      });
      return parse(() => readReply(body));
    },

    async transcribe({ provider, keys, recordingUri, signal }) {
      const api = TRANSCRIPTION[provider];
      const recording = await readRecording(recordingUri);
      const body = await sendWithRotation({
        models: api.models,
        keys,
        signal,
        build: (model, key) => api.build(recording, model, key),
      });
      return parse(() => api.parse(body));
    },

    checkKey: (provider, key) =>
      checkAiKey({
        url: `${BASE_URLS[provider]}/models`,
        headers: { Authorization: `Bearer ${key}` },
      }),
  };
}
