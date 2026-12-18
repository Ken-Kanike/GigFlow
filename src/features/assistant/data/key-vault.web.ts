import { AppError } from '@/core/errors/app-error';

import type { KeyVault } from '../domain/ai-provider';
import { decodeCredentials, hasKeys, vaultName } from './vault-codec';

/**
 * Browsers have no keychain. The API keys are encrypted with a key that the browser creates and
 * never reveals, so they are not readable in storage. Code running on this page could still use
 * them, which makes this weaker than the phone's keychain.
 */
const DATABASE = 'gigflow-vault';
const STORE = 'keys';
const MASTER_KEY = 'master';

function request<T>(source: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    source.onsuccess = () => resolve(source.result);
    source.onerror = () => reject(source.error);
  });
}

async function masterKey(): Promise<CryptoKey> {
  if (!globalThis.crypto?.subtle) {
    throw new AppError('vault/insecure', "This page can't store keys safely. Open it over HTTPS.");
  }
  const open = indexedDB.open(DATABASE, 1);
  open.onupgradeneeded = () => open.result.createObjectStore(STORE);
  const database = await request(open);
  try {
    const store = (mode: IDBTransactionMode) =>
      database.transaction(STORE, mode).objectStore(STORE);
    const existing: unknown = await request(store('readonly').get(MASTER_KEY));
    if (existing instanceof CryptoKey) return existing;
    const created = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
      'encrypt',
      'decrypt',
    ]);
    await request(store('readwrite').put(created, MASTER_KEY));
    return created;
  } finally {
    database.close();
  }
}

const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const fromBase64 = (text: string) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));

export const keyVault: KeyVault = {
  async load(userId) {
    const [iv, data] = (localStorage.getItem(vaultName(userId)) ?? '').split('.');
    if (!iv || !data) return decodeCredentials(null);
    try {
      const plain = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: fromBase64(iv) },
        await masterKey(),
        fromBase64(data),
      );
      return decodeCredentials(new TextDecoder().decode(plain));
    } catch {
      // The browser cleared its key store. The saved text is useless without it.
      return decodeCredentials(null);
    }
  },
  async save(userId, credentials) {
    if (!hasKeys(credentials)) {
      localStorage.removeItem(vaultName(userId));
      return;
    }
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      await masterKey(),
      new TextEncoder().encode(JSON.stringify(credentials)),
    );
    localStorage.setItem(vaultName(userId), `${toBase64(iv)}.${toBase64(new Uint8Array(data))}`);
  },
};
