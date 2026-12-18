import { getApp, getApps, initializeApp } from 'firebase/app';

import { firebaseConfig } from '@/core/config/env';

export const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
