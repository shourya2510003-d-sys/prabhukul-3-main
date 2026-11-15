/**
 * Browser & Device Native Notification Service for Prabhukul
 * Supports:
 * - Web Push / HTML5 Notification API
 * - Local timer / reminder triggers
 * - WhatsApp Reminder fallback dispatch
 */

export async function requestNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }

  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch (e) {
    return 'denied';
  }
}

export function isNotificationSupported() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function hasNotificationPermission() {
  return isNotificationSupported() && Notification.permission === 'granted';
}

/**
 * Trigger an immediate notification banner on customer's device/phone
 */
export function sendPhoneNotification({ title, body, icon = '/favicon.png', tag = 'prabhukul-spin' }) {
  if (!hasNotificationPermission()) return false;

  try {
    const notif = new Notification(title, {
      body,
      icon,
      badge: icon,
      tag,
      renotify: true,
      requireInteraction: false,
    });

    notif.onclick = () => {
      window.focus();
      window.location.href = '/customer/profile';
    };

    return true;
  } catch (err) {
    console.warn('Native notification failed:', err);
    return false;
  }
}

/**
 * Schedule 24hr spin reminder on device
 */
const SPIN_REMINDER_KEY = 'pk_spin_reminder_schedule';

export function scheduleSpinAvailableReminder(nextAvailableIso) {
  if (typeof window === 'undefined') return;

  const targetTime = new Date(nextAvailableIso).getTime();
  localStorage.setItem(SPIN_REMINDER_KEY, JSON.stringify({
    targetTime,
    notified: false
  }));

  const delayMs = targetTime - Date.now();
  if (delayMs > 0 && delayMs <= 24 * 60 * 60 * 1000) {
    setTimeout(() => {
      checkAndSendSpinReminder();
    }, delayMs);
  }
}

export function checkAndSendSpinReminder() {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(SPIN_REMINDER_KEY);
    if (!raw) return;
    const schedule = JSON.parse(raw);
    
    if (!schedule.notified && Date.now() >= schedule.targetTime) {
      const sent = sendPhoneNotification({
        title: '🎉 Daily Spin & Win is Active!',
        body: 'Your free daily wheel spin is ready! Spin now to win up to 500 Gold Coins or free gift sample.',
      });

      if (sent) {
        schedule.notified = true;
        localStorage.setItem(SPIN_REMINDER_KEY, JSON.stringify(schedule));
      }
    }
  } catch (e) {}
}
