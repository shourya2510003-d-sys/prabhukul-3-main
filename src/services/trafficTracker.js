import { db } from './firebase';
import { doc, getDoc, setDoc, increment } from 'firebase/firestore';

/**
 * Lightweight real-time traffic and visit tracker using Firestore.
 * Aggregates daily page views and visits so it scales gracefully.
 */
export async function trackPageView(pagePath = '/') {
  if (typeof window === 'undefined') return;

  // Don't track admin pages or automated bots / Lighthouse crawlers
  if (pagePath.startsWith('/admin')) return;
  const ua = navigator?.userAgent || '';
  if (/Lighthouse|HeadlessChrome|Chrome-Lighthouse|bot|crawler|spider/i.test(ua)) return;

  try {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const docRef = doc(db, 'analytics_daily', today);

    // Track unique visitor per day via localStorage flag
    const visitKey = `pk_visited_${today}`;
    const isNewVisitorToday = !localStorage.getItem(visitKey);

    const updatePayload = {
      date: today,
      pageViews: increment(1),
      updatedAt: new Date().toISOString()
    };

    if (isNewVisitorToday) {
      updatePayload.visits = increment(1);
      localStorage.setItem(visitKey, '1');
    }

    await setDoc(docRef, updatePayload, { merge: true });
  } catch (err) {
    // Non-blocking fallback
    console.debug('Traffic tracking skipped:', err?.message);
  }
}
