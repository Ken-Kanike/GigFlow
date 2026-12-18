import { AppError } from '@/core/errors/app-error';

/** Short enough that the next model still gets a chance while the user waits. */
const REQUEST_TIMEOUT_MS = 20_000;
const COOLDOWN_MS = 60_000;
const MAX_ATTEMPTS = 8;

const OFFLINE = new AppError(
  'ai/network',
  "We couldn't reach the AI service. Check your connection and try again.",
);
const REJECTED_KEY = new AppError(
  'ai/invalid-key',
  "This API key wasn't accepted. Check it in Settings > AI keys.",
);
const LIMIT_REACHED = new AppError(
  'ai/limit',
  'The free limit of your API keys is used up for now. Wait a minute, or add another key in Settings > AI keys.',
);
export const BUSY = new AppError(
  'ai/busy',
  'The AI service is busy right now. Try again in a moment.',
);

export interface AiRequest {
  url: string;
  headers: Record<string, string>;
  body?: string | FormData;
}

interface AiResponse {
  status: number;
  body: string;
}

/** A timeout returns status 408, so that the caller can try another model. */
async function send(request: AiRequest, signal?: AbortSignal): Promise<AiResponse> {
  const controller = new AbortController();
  const stop = () => controller.abort();
  const timer = setTimeout(stop, REQUEST_TIMEOUT_MS);
  signal?.addEventListener('abort', stop);
  try {
    const response = await fetch(request.url, {
      method: request.body ? 'POST' : 'GET',
      headers: request.headers,
      body: request.body,
      signal: controller.signal,
    });
    return { status: response.status, body: await response.text() };
  } catch {
    if (signal?.aborted) throw new AppError('aborted', 'Stopped.');
    if (controller.signal.aborted) return { status: 408, body: '' };
    throw OFFLINE;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', stop);
  }
}

const isOk = (status: number) => status >= 200 && status < 300;
const isRejectedKey = ({ status, body }: AiResponse) =>
  status === 401 || status === 403 || (status === 400 && /api key/i.test(body));

/** Resolves when the key is valid. A key that only reached its limit is valid too. */
export async function checkAiKey(request: AiRequest): Promise<void> {
  const response = await send(request);
  if (isOk(response.status) || response.status === 429) return;
  throw isRejectedKey(response) ? REJECTED_KEY : BUSY;
}

interface RotatedRequest {
  models: readonly string[];
  keys: readonly string[];
  signal: AbortSignal;
  build: (model: string, key: string) => AiRequest;
}

/** Sends a request with the first model and key that work, and remembers used-up limits. */
export function createKeyRotation(now: () => number) {
  /** A key has its own limit for every model. */
  const coolingUntil = new Map<string, number>();

  return async ({ models, keys, signal, build }: RotatedRequest): Promise<string> => {
    const rejected = new Set<string>();
    let attempts = 0;
    let limited = false;

    for (const model of models) {
      for (const key of keys) {
        const pair = `${model} ${key}`;
        if (rejected.has(key)) continue;
        if ((coolingUntil.get(pair) ?? 0) > now()) {
          limited = true;
          continue;
        }
        if (attempts >= MAX_ATTEMPTS) throw limited ? LIMIT_REACHED : BUSY;
        attempts += 1;

        const response = await send(build(model, key), signal);
        if (isOk(response.status)) return response.body;
        if (isRejectedKey(response)) {
          rejected.add(key);
        } else if (response.status === 429) {
          limited = true;
          coolingUntil.set(pair, now() + COOLDOWN_MS);
        } else {
          // The model is missing, overloaded, or wrote a bad tool call. Another key won't help.
          break;
        }
      }
    }

    if (keys.length > 0 && rejected.size === keys.length) throw REJECTED_KEY;
    throw limited ? LIMIT_REACHED : BUSY;
  };
}
