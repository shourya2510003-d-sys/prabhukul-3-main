import { doc, onSnapshot, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import { isMobileApp } from '../utils/platform';

// Current App Version installed in this APK build
export const CURRENT_APP_VERSION = '1.0.1';
export const CURRENT_APP_BUILD = 101;

const UPDATE_STORAGE_KEY = 'pk_app_update_info';

/**
 * Listen for app update broadcast from Firestore
 * Collection: 'prabhukul', Document: 'app_release'
 */
export function subscribeAppUpdates(callback) {
  if (typeof window === 'undefined' || !isMobileApp()) return () => {};

  try {
    const unsub = onSnapshot(
      doc(db, 'prabhukul', 'app_release'),
      (docSnap) => {
        if (docSnap.exists()) {
          const info = docSnap.data();
          localStorage.setItem(UPDATE_STORAGE_KEY, JSON.stringify(info));
          callback(evaluateUpdate(info));
        } else {
          // Initialize default cloud release doc if missing
          initDefaultReleaseDoc();
        }
      },
      (error) => {
        console.warn('App update listener error (offline or permission):', error);
        // Fallback to cached update info
        const cached = localStorage.getItem(UPDATE_STORAGE_KEY);
        if (cached) {
          try {
            callback(evaluateUpdate(JSON.parse(cached)));
          } catch (e) {}
        }
      }
    );
    return unsub;
  } catch (err) {
    console.warn('Error subscribing to app updates:', err);
    return () => {};
  }
}

/**
 * Compare current version with cloud version
 */
export function evaluateUpdate(cloudInfo) {
  if (!cloudInfo || !cloudInfo.latestVersion) {
    return { hasUpdate: false };
  }

  const latestBuild = parseInt(cloudInfo.latestBuildNumber || '0', 10);
  const isNewer = latestBuild > CURRENT_APP_BUILD || isVersionGreater(cloudInfo.latestVersion, CURRENT_APP_VERSION);

  return {
    hasUpdate: isNewer,
    latestVersion: cloudInfo.latestVersion,
    latestBuildNumber: latestBuild,
    currentVersion: CURRENT_APP_VERSION,
    currentBuildNumber: CURRENT_APP_BUILD,
    releaseNotes: cloudInfo.releaseNotes || 'Naye features, performance improvements aur bug fixes add kiye gaye hain.',
    apkDownloadUrl: cloudInfo.apkDownloadUrl || 'https://prabhukul.com/download/app.apk',
    forceUpdate: Boolean(cloudInfo.forceUpdate),
    releaseDate: cloudInfo.releaseDate || new Date().toISOString().split('T')[0],
  };
}

function isVersionGreater(v1, v2) {
  const parts1 = v1.split('.').map(n => parseInt(n, 10) || 0);
  const parts2 = v2.split('.').map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(parts1.length, parts2.length); i++) {
    const p1 = parts1[i] || 0;
    const p2 = parts2[i] || 0;
    if (p1 > p2) return true;
    if (p1 < p2) return false;
  }
  return false;
}

/**
 * Admin action: Publish new update to all users
 */
export async function publishAppUpdate({ latestVersion, latestBuildNumber, releaseNotes, apkDownloadUrl, forceUpdate }) {
  const payload = {
    latestVersion: latestVersion.trim(),
    latestBuildNumber: parseInt(latestBuildNumber, 10) || (CURRENT_APP_BUILD + 1),
    releaseNotes: releaseNotes.trim(),
    apkDownloadUrl: apkDownloadUrl.trim(),
    forceUpdate: Boolean(forceUpdate),
    releaseDate: new Date().toISOString().split('T')[0],
    updatedAt: Date.now(),
  };

  await setDoc(doc(db, 'prabhukul', 'app_release'), payload, { merge: true });
  localStorage.setItem(UPDATE_STORAGE_KEY, JSON.stringify(payload));
  return payload;
}

export async function fetchCurrentCloudRelease() {
  try {
    const snap = await getDoc(doc(db, 'prabhukul', 'app_release'));
    if (snap.exists()) return snap.data();
  } catch (e) {
    console.warn('Failed fetching release doc:', e);
  }
  const cached = localStorage.getItem(UPDATE_STORAGE_KEY);
  return cached ? JSON.parse(cached) : null;
}

async function initDefaultReleaseDoc() {
  try {
    await setDoc(doc(db, 'prabhukul', 'app_release'), {
      latestVersion: CURRENT_APP_VERSION,
      latestBuildNumber: CURRENT_APP_BUILD,
      releaseNotes: 'Prabhukul Official Android App initial release with Shop, Wallet & Admin Desk',
      apkDownloadUrl: 'https://prabhukul.com/download/app.apk',
      forceUpdate: false,
      releaseDate: new Date().toISOString().split('T')[0],
      updatedAt: Date.now(),
    }, { merge: true });
  } catch (e) {}
}
