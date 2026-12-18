import type { Persistence, ReactNativeAsyncStorage } from 'firebase/auth';

// Firebase ships this function in its React Native build but leaves it out of the public types.
declare module 'firebase/auth' {
  export function getReactNativePersistence(storage: ReactNativeAsyncStorage): Persistence;
}
