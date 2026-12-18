import { z } from 'zod';

import type { AiProvider } from '../domain/ai-provider';
import type { AiRequest } from './ai-request';
import type { RecordingData } from './read-recording';

interface TranscriptionApi {
  models: readonly string[];
  build: (recording: RecordingData, model: string, key: string) => AiRequest;
  parse: (body: string) => string;
}

const INSTRUCTION =
  'Write down the words in this recording, in the language that is spoken. Reply with the words only. If nobody speaks, reply with nothing.';

const groqReply = z.object({ text: z.string() });
const geminiReply = z.object({
  candidates: z
    .array(
      z.object({
        content: z.object({ parts: z.array(z.object({ text: z.string().optional() })).optional() }),
      }),
    )
    .min(1),
});

/** Speech to text is the one place where the two providers have different formats. */
export const TRANSCRIPTION: Record<AiProvider, TranscriptionApi> = {
  groq: {
    models: ['whisper-large-v3-turbo', 'whisper-large-v3'],
    build: ({ mimeType, base64 }, model, key) => {
      const body = new FormData();
      body.append('model', model);
      body.append('url', `data:${mimeType};base64,${base64}`);
      return {
        url: 'https://api.groq.com/openai/v1/audio/transcriptions',
        headers: { Authorization: `Bearer ${key}` },
        body,
      };
    },
    parse: (body) => groqReply.parse(JSON.parse(body)).text.trim(),
  },
  gemini: {
    models: ['gemini-3.5-flash-lite', 'gemini-3.8-flash'],
    build: ({ mimeType, base64 }, model, key) => ({
      url: `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: INSTRUCTION }, { inline_data: { mime_type: mimeType, data: base64 } }],
          },
        ],
      }),
    }),
    parse: (body) =>
      (geminiReply.parse(JSON.parse(body)).candidates[0]?.content.parts ?? [])
        .map((part) => part.text ?? '')
        .join('')
        .trim(),
  },
};
