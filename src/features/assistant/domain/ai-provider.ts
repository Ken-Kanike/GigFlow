import { z } from 'zod';

export const AI_PROVIDERS = ['groq', 'gemini'] as const;
export type AiProvider = (typeof AI_PROVIDERS)[number];

interface ProviderInfo {
  name: string;
  keyPlaceholder: string;
  keyUrl: string;
}

export const PROVIDER_INFO: Record<AiProvider, ProviderInfo> = {
  groq: {
    name: 'Groq',
    keyPlaceholder: 'gsk_...',
    keyUrl: 'https://console.groq.com/keys',
  },
  gemini: {
    name: 'Gemini',
    keyPlaceholder: 'AQ... or AIza...',
    keyUrl: 'https://aistudio.google.com/apikey',
  },
};

/** Recognizes a pasted key, so that it is never sent to the wrong company. */
export function detectProvider(key: string): AiProvider | null {
  const trimmed = key.trim();
  if (trimmed.startsWith('gsk_')) return 'groq';
  if (trimmed.startsWith('AIza') || trimmed.startsWith('AQ.')) return 'gemini';
  return null;
}

/** People may paste several free keys at once, separated by commas or line breaks. */
export function parseKeys(input: string): string[] {
  return [...new Set(input.split(/[\s,]+/).filter((key) => key.length > 0))];
}

export const aiCredentialsSchema = z.object({
  active: z.enum(AI_PROVIDERS).nullable(),
  keys: z.object({
    groq: z.array(z.string()).default([]),
    gemini: z.array(z.string()).default([]),
  }),
});
export type AiCredentials = z.infer<typeof aiCredentialsSchema>;

export const NO_CREDENTIALS: AiCredentials = { active: null, keys: { groq: [], gemini: [] } };

/** Stores AI keys on this device only. Keys never go to the GigFlow database. */
export interface KeyVault {
  load(userId: string): Promise<AiCredentials>;
  save(userId: string, credentials: AiCredentials): Promise<void>;
}
