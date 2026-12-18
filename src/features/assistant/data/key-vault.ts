import * as SecureStore from 'expo-secure-store';

import type { KeyVault } from '../domain/ai-provider';
import { decodeCredentials, hasKeys, vaultName } from './vault-codec';

/** Android Keystore or iOS Keychain. The keys don't move to other devices or into backups. */
const options: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

export const keyVault: KeyVault = {
  async load(userId) {
    return decodeCredentials(await SecureStore.getItemAsync(vaultName(userId), options));
  },
  async save(userId, credentials) {
    if (!hasKeys(credentials)) {
      await SecureStore.deleteItemAsync(vaultName(userId), options);
      return;
    }
    await SecureStore.setItemAsync(vaultName(userId), JSON.stringify(credentials), options);
  },
};
