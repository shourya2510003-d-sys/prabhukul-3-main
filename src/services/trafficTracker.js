import { db } from './firebase';
import { doc, setDoc, increment, collection, onSnapshot } from 'firebase/firestore';

const ACTIVE_HEARTBEAT_INTERVAL = 15000; // 15 seconds
const SESSION_TIMEOUT_MS = 60000; // 60 seconds of inactivity = session ended

/**
 * Generates or retrieves a persistent anonymous device session ID
 */
function getVisitorSessionId() {
  if (typeof window === 'undefined') return 'server_session';
  let sid = sessionStorage.getItem('pk_visitor_session_id');
  if (!sid) {
    sid = 'vs_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
    sessionStorage.setItem('pk_visitor_session_id', sid);
  }
  return sid;
}

/**
 * Tracks real-time active visitor presence via Firestore 'active_visitors' collection
 * and records daily page views in 'analytics_daily'.
 */
export function initVisitorHeartbeat(pagePath = '/') {
  if (typeof window === 'undefined') return () => {};
  if (pagePath.startsWith('/admin')) return () => {};

  const ua = navigator?.userAgent || '';
  if (/Lighthouse|HeadlessChrome|Chrome-Lighthouse|bot|crawler|spider/i.test(ua)) {
    return () => {};
  }

  const sessionId = getVisitorSessionId();
  const visitorDocRef = doc(db, 'active_visitors', sessionId);

  const sendPing = async () => {
    try {
      await setDoc(visitorDocRef, {
        sessionId,
        page: pagePath,
        lastSeen: Date.now(),
        referrer: document.referrer || 'direct',
        ua: navigator.userAgent?.substring(0, 80) || ''
      }, { merge: true });
    } catch (e) {
      // Non-blocking
    }
  };

  // Initial ping on navigation
  sendPing();

  // Recurring heartbeat while page is open
  const intervalId = setInterval(sendPing, ACTIVE_HEARTBEAT_INTERVAL);

  return () => {
    clearInterval(intervalId);
  };
}

/**
 * Real-time listener for Admin Dashboard to get exact live online users
 * Calculates how many visitors pinged within the last 60 seconds
 */
export function subscribeToLiveVisitors(callback) {
  try {
    const colRef = collection(db, 'active_visitors');
    return onSnapshot(colRef, (snap) => {
      const now = Date.now();
      let activeCount = 0;
      snap.docs.forEach(docSnap => {
        const data = docSnap.data();
        if (data && data.lastSeen && (now - data.lastSeen) < SESSION_TIMEOUT_MS) {
          activeCount++;
        }
      });
      callback(activeCount);
    }, (err) => {
      console.debug('active_visitors listener notice:', err?.message);
      callback(0);
    });
  } catch (err) {
    console.debug('Failed to subscribe to live visitors:', err);
    callback(0);
    return () => {};
  }
}

/**
 * Lightweight real-time traffic and visit tracker using Firestore.
 * Aggregates daily page views and visits so it scales gracefully.
 */
export async function trackPageView(pagePath = '/') {
  if (typeof window === 'undefined') return;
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
    console.debug('Traffic tracking skipped:', err?.message);
  }
}
