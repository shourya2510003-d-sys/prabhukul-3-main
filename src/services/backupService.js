import { getProducts, getHomeData, getAdminSettings, getCategories, getMedia, saveProduct, saveHomeData, saveAdminSettings, saveToStorage, STORAGE_KEYS } from './db';
import { db } from './firebase';
import { collection, addDoc, getDocs, query, orderBy, limit, doc, setDoc } from 'firebase/firestore';

/**
 * Service to handle complete Website Data Backup & Restore
 * Supports:
 * 1. Export Full Backup JSON to PC (Products, Categories, Home/About/Settings, Media Catalog)
 * 2. Restore Backup from JSON File
 * 3. Automatic / Manual Cloud Snapshots in Firestore ('site_backups' collection)
 * 4. 1-Click Restore from Cloud Snapshot
 */

export async function createFullBackup(label = 'Manual Backup') {
  const products = getProducts();
  const homepage = getHomeData();
  const settings = getAdminSettings();
  const categories = getCategories();
  const media = getMedia();

  const backupData = {
    version: '1.0',
    createdAt: new Date().toISOString(),
    timestamp: Date.now(),
    label,
    data: {
      products,
      homepage,
      settings,
      categories,
      media
    }
  };

  // 1. Also store cloud snapshot in Firestore so admin can restore even without file
  try {
    const backupSummary = {
      label,
      createdAt: backupData.createdAt,
      timestamp: backupData.timestamp,
      itemCounts: {
        products: products.length,
        categories: categories.length,
        media: media.length
      },
      // Store compact snapshot (excluding heavy base64 media if any)
      products,
      homepage,
      settings,
      categories
    };
    await addDoc(collection(db, 'site_backups'), backupSummary);
  } catch (cloudErr) {
    console.warn('Failed saving cloud snapshot to Firestore:', cloudErr);
  }

  return backupData;
}

export function downloadBackupFile(backupData) {
  const dateStr = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const fileName = `prabhukul_backup_${dateStr}.json`;
  const jsonStr = JSON.stringify(backupData, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function restoreFullBackup(backupData) {
  if (!backupData || !backupData.data) {
    throw new Error('Invalid backup file format: missing "data" property.');
  }

  const { products, homepage, settings, categories, media } = backupData.data;

  // Restore Products
  if (Array.isArray(products) && products.length > 0) {
    // Explicitly guarantee visible is boolean
    const sanitizedProducts = products.map(p => ({
      ...p,
      visible: p.visible !== false
    }));
    saveToStorage(STORAGE_KEYS.PRODUCTS, sanitizedProducts);
  }

  // Restore Homepage & About & Settings
  if (homepage && typeof homepage === 'object') {
    saveToStorage(STORAGE_KEYS.HOMEPAGE, homepage);
  }

  // Restore Categories
  if (Array.isArray(categories) && categories.length > 0) {
    saveToStorage(STORAGE_KEYS.CATEGORIES, categories);
  }

  // Restore Media
  if (Array.isArray(media) && media.length > 0) {
    saveToStorage(STORAGE_KEYS.MEDIA, media);
  }

  // Restore Settings
  if (settings && typeof settings === 'object') {
    saveAdminSettings(settings);
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('pk_data_updated'));
  }

  return true;
}

export async function fetchCloudBackups(limitCount = 10) {
  try {
    const q = query(collection(db, 'site_backups'), orderBy('timestamp', 'desc'), limit(limitCount));
    const snapshot = await getDocs(q);
    const backups = [];
    snapshot.forEach(docSnap => {
      backups.push({
        id: docSnap.id,
        ...docSnap.data()
      });
    });
    return backups;
  } catch (err) {
    console.warn('Error fetching cloud backups:', err);
    return [];
  }
}

export async function restoreFromCloudSnapshot(snapshot) {
  if (!snapshot) throw new Error('No snapshot data provided');

  const products = snapshot.products;
  const homepage = snapshot.homepage;
  const categories = snapshot.categories;
  const settings = snapshot.settings;

  if (Array.isArray(products)) {
    const sanitizedProducts = products.map(p => ({
      ...p,
      visible: p.visible !== false
    }));
    saveToStorage(STORAGE_KEYS.PRODUCTS, sanitizedProducts);
  }

  if (homepage) {
    saveToStorage(STORAGE_KEYS.HOMEPAGE, homepage);
  }

  if (Array.isArray(categories)) {
    saveToStorage(STORAGE_KEYS.CATEGORIES, categories);
  }

  if (settings) {
    saveAdminSettings(settings);
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('pk_data_updated'));
  }

  return true;
}
