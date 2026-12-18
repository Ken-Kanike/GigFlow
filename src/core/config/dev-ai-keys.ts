import Constants from 'expo-constants';
import { z } from 'zod';

const schema = z.object({ groq: z.array(z.string()), gemini: z.array(z.string()) });

/** Test keys from `.env`. Always empty outside development. See `app.config.js`. */
export function getDevAiKeys(): z.infer<typeof schema> {
  const none = { groq: [], gemini: [] };
  if (!__DEV__) return none;
  const parsed = schema.safeParse(Constants.expoConfig?.extra?.devAiKeys);
  return parsed.success ? parsed.data : none;
}
