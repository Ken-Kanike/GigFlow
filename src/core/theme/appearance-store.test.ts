import AsyncStorage from '@react-native-async-storage/async-storage';

import { useAppearanceStore } from './appearance-store';

describe('useAppearanceStore', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    useAppearanceStore.setState({ mode: 'system', loaded: false });
  });

  it('defaults to system when storage is empty or invalid', async () => {
    await useAppearanceStore.getState().load();
    expect(useAppearanceStore.getState()).toMatchObject({ mode: 'system', loaded: true });

    await AsyncStorage.setItem('gigflow.appearance.v1', 'neon');
    await useAppearanceStore.getState().load();
    expect(useAppearanceStore.getState().mode).toBe('system');
  });

  it('persists and reloads dark and light appearance modes', async () => {
    await useAppearanceStore.getState().setMode('dark');
    expect(useAppearanceStore.getState().mode).toBe('dark');

    useAppearanceStore.setState({ mode: 'system', loaded: false });
    await useAppearanceStore.getState().load();
    expect(useAppearanceStore.getState()).toMatchObject({ mode: 'dark', loaded: true });
  });
});
