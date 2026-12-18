import { z } from 'zod';

const envSchema = z.object({
  apiKey: z.string().min(1),
  authDomain: z.string().min(1),
  projectId: z.string().min(1),
  appId: z.string().min(1),
});

// Expo inlines EXPO_PUBLIC_* only when each variable is read by its full static name.
const result = envSchema.safeParse({
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
});

if (!result.success) {
  throw new Error('Missing Firebase configuration. Copy .env.example to .env and fill it in.');
}

export const firebaseConfig = result.data;
