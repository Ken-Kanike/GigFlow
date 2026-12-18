import { AppError } from '@/core/errors/app-error';

import type { AiCredentials, KeyVault } from '../domain/ai-provider';
import { createAiSettings } from './ai-settings-store';

const NO_DEV_KEYS = { groq: [], gemini: [] };

function setup(devKeys: { groq: string[]; gemini: string[] } = NO_DEV_KEYS) {
  const saved = new Map<string, AiCredentials>();
  const vault: KeyVault = {
    load: async (userId) => saved.get(userId) ?? { active: null, keys: { groq: [], gemini: [] } },
    save: async (userId, credentials) => void saved.set(userId, credentials),
  };
  const checkKey = jest.fn().mockResolvedValue(undefined);
  const settings = createAiSettings({ vault, client: { checkKey }, devKeys });
  return { ...settings, saved, checkKey };
}

describe('createAiSettings', () => {
  it('has no connection until the user adds a key', async () => {
    const { store, getConnection } = setup();
    await store.getState().load('ana');

    expect(store.getState().active).toBeNull();
    await expect(getConnection()).resolves.toBeNull();
  });

  it('checks and saves pasted keys, and keeps only their endings in the state', async () => {
    const { store, getConnection, checkKey, saved } = setup();
    await store.getState().load('ana');
    await store.getState().addKeys('groq', 'gsk_first1111, gsk_second2222');

    expect(checkKey).toHaveBeenCalledTimes(2);
    expect(saved.get('ana')?.keys.groq).toEqual(['gsk_first1111', 'gsk_second2222']);
    expect(store.getState().savedHints.groq).toEqual(['1111', '2222']);
    expect(JSON.stringify(store.getState())).not.toContain('gsk_');
    await expect(getConnection()).resolves.toEqual({
      provider: 'groq',
      keys: ['gsk_first1111', 'gsk_second2222'],
    });
  });

  it('never sends a key to the wrong provider or saves a rejected key', async () => {
    const { store, checkKey, saved } = setup();
    await store.getState().load('ana');

    await expect(store.getState().addKeys('gemini', 'gsk_key')).rejects.toMatchObject({
      code: 'ai/wrong-provider',
    });
    expect(checkKey).not.toHaveBeenCalled();

    checkKey.mockRejectedValue(new AppError('ai/invalid-key', 'Not accepted'));
    await expect(store.getState().addKeys('groq', 'gsk_key')).rejects.toThrow('Not accepted');
    expect(saved.size).toBe(0);
  });

  it('uses saved keys before development keys, and falls back after a removal', async () => {
    const { store, getConnection } = setup({ groq: ['dev-groq'], gemini: [] });
    await store.getState().load('ana');
    await expect(getConnection()).resolves.toEqual({ provider: 'groq', keys: ['dev-groq'] });

    await store.getState().addKeys('gemini', 'AIza-mine');
    await expect(getConnection()).resolves.toEqual({ provider: 'gemini', keys: ['AIza-mine'] });
    await store.getState().setActive('groq');
    await store.getState().addKeys('groq', 'gsk_mine');
    await expect(getConnection()).resolves.toEqual({
      provider: 'groq',
      keys: ['gsk_mine', 'dev-groq'],
    });

    await store.getState().setActive('gemini');
    await store.getState().removeKey('gemini', 0);
    expect(store.getState().active).toBe('groq');
  });

  it('separates accounts on a shared device', async () => {
    const { store, getConnection } = setup();
    await store.getState().load('ana');
    await store.getState().addKeys('groq', 'gsk_ana');
    store.getState().close();
    await expect(getConnection()).resolves.toBeNull();

    await store.getState().load('ben');
    await expect(getConnection()).resolves.toBeNull();
    await store.getState().load('ana');
    await expect(getConnection()).resolves.toMatchObject({ keys: ['gsk_ana'] });
  });
});
