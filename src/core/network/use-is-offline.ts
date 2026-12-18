import { useNetworkState } from 'expo-network';

export function useIsOffline(): boolean {
  const { isConnected } = useNetworkState();
  return isConnected === false;
}
