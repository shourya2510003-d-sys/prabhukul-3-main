import { Capacitor } from '@capacitor/core';

/**
 * Check if running inside mobile application (Capacitor Android/iOS)
 */
export function isMobileApp() {
  if (typeof window === 'undefined') return false;
  try {
    return Capacitor.isNativePlatform();
  } catch (e) {
    return false;
  }
}
