import { type AiCredentials, aiCredentialsSchema, NO_CREDENTIALS } from '../domain/ai-provider';

/** SecureStore allows only letters, digits, ".", "-" and "_" in names. */
export const vaultName = (userId: string) => `gigflow.ai-keys.v1.${userId}`;

export function decodeCredentials(json: string | null): AiCredentials {
  if (!json) return NO_CREDENTIALS;
  try {
    const parsed = aiCredentialsSchema.safeParse(JSON.parse(json));
    return parsed.success ? parsed.data : NO_CREDENTIALS;
  } catch {
    return NO_CREDENTIALS;
  }
}

export const hasKeys = (credentials: AiCredentials) =>
  Object.values(credentials.keys).some((keys) => keys.length > 0);
