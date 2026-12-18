import { createStore } from 'zustand/vanilla';

import { AppError, toAppError } from '@/core/errors/app-error';

import {
  AI_PROVIDERS,
  type AiCredentials,
  type AiProvider,
  detectProvider,
  type KeyVault,
  NO_CREDENTIALS,
  parseKeys,
  PROVIDER_INFO,
} from '../domain/ai-provider';
import type { ChatClient } from '../domain/chat-client';

export interface AiConnection {
  provider: AiProvider;
  keys: string[];
}

export interface AiSettingsState {
  loaded: boolean;
  /** The provider in use. Null means that the assistant has no key. */
  active: AiProvider | null;
  /** The last characters of each saved key. Full keys never enter the app state. */
  savedHints: Record<AiProvider, string[]>;
  devKeyCounts: Record<AiProvider, number>;
  load: (userId: string) => Promise<void>;
  close: () => void;
  addKeys: (provider: AiProvider, input: string) => Promise<void>;
  removeKey: (provider: AiProvider, index: number) => Promise<void>;
  setActive: (provider: AiProvider) => Promise<void>;
}

interface Dependencies {
  vault: KeyVault;
  client: Pick<ChatClient, 'checkKey'>;
  devKeys: Record<AiProvider, string[]>;
}

const NO_HINTS: Record<AiProvider, string[]> = { groq: [], gemini: [] };

export function createAiSettings({ vault, client, devKeys }: Dependencies) {
  let userId: string | null = null;
  let loading: Promise<void> | null = null;
  let credentials: AiCredentials = NO_CREDENTIALS;

  const keysOf = (provider: AiProvider) => [
    ...new Set([...credentials.keys[provider], ...devKeys[provider]]),
  ];
  const resolveActive = (): AiProvider | null => {
    const chosen = credentials.active;
    if (chosen && keysOf(chosen).length > 0) return chosen;
    return AI_PROVIDERS.find((provider) => keysOf(provider).length > 0) ?? null;
  };

  const store = createStore<AiSettingsState>()((set) => {
    const publish = () =>
      set({
        loaded: true,
        active: resolveActive(),
        savedHints: {
          groq: credentials.keys.groq.map((key) => key.slice(-4)),
          gemini: credentials.keys.gemini.map((key) => key.slice(-4)),
        },
      });

    const save = async (owner: string, next: AiCredentials) => {
      // The user may have signed out while a key was being checked.
      if (userId !== owner) return;
      try {
        await vault.save(owner, next);
      } catch {
        throw new AppError('vault/failed', "We couldn't save the key on this device. Try again.");
      }
      if (userId !== owner) return;
      credentials = next;
      publish();
    };

    const requireUser = async () => {
      await loading;
      if (!userId) throw new AppError('vault/no-user', 'Sign in to manage your AI keys.');
      return userId;
    };

    return {
      loaded: false,
      active: null,
      savedHints: NO_HINTS,
      devKeyCounts: { groq: devKeys.groq.length, gemini: devKeys.gemini.length },
      load: (nextUserId) => {
        if (userId === nextUserId && loading) return loading;
        userId = nextUserId;
        credentials = NO_CREDENTIALS;
        set({ loaded: false, active: null, savedHints: NO_HINTS });
        loading = vault
          .load(nextUserId)
          .catch(() => NO_CREDENTIALS)
          .then((loaded) => {
            if (userId !== nextUserId) return;
            credentials = loaded;
            publish();
          });
        return loading;
      },
      close: () => {
        userId = null;
        loading = null;
        credentials = NO_CREDENTIALS;
        set({ loaded: false, active: null, savedHints: NO_HINTS });
      },
      async addKeys(provider, input) {
        const owner = await requireUser();
        const keys = parseKeys(input);
        if (keys.length === 0) throw new AppError('ai/no-key', 'Enter an API key.');
        const other = keys
          .map(detectProvider)
          .find((detected) => detected && detected !== provider);
        if (other) {
          const { name } = PROVIDER_INFO[other];
          throw new AppError('ai/wrong-provider', `This is a ${name} key. Choose ${name} first.`);
        }
        try {
          await Promise.all(keys.map((key) => client.checkKey(provider, key)));
        } catch (error) {
          throw toAppError(error);
        }
        await save(owner, {
          active: provider,
          keys: {
            ...credentials.keys,
            [provider]: [...new Set([...credentials.keys[provider], ...keys])],
          },
        });
      },
      async removeKey(provider, index) {
        const owner = await requireUser();
        await save(owner, {
          ...credentials,
          keys: {
            ...credentials.keys,
            [provider]: credentials.keys[provider].filter((_, position) => position !== index),
          },
        });
      },
      async setActive(provider) {
        const owner = await requireUser();
        await save(owner, { ...credentials, active: provider });
      },
    };
  });

  return {
    store,
    getConnection: async (): Promise<AiConnection | null> => {
      await loading;
      const provider = resolveActive();
      return provider && { provider, keys: keysOf(provider) };
    },
  };
}
