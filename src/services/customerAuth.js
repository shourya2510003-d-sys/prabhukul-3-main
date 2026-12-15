import { db } from './firebase';
import { 
  collection, doc, getDoc, setDoc, updateDoc, 
  getDocs, query, orderBy, serverTimestamp 
} from 'firebase/firestore';

const CUSTOMER_SESSION_KEY = 'pk_customer_session';

/**
 * Get currently logged-in customer session from localStorage
 */
export function getCurrentCustomer() {
  try {
    const raw = localStorage.getItem(CUSTOMER_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

/**
 * Save customer session in localStorage and broadcast update
 */
export function setCustomerSession(customer) {
  if (customer) {
    localStorage.setItem(CUSTOMER_SESSION_KEY, JSON.stringify(customer));
  } else {
    localStorage.removeItem(CUSTOMER_SESSION_KEY);
  }
  window.dispatchEvent(new Event('pk_customer_auth_changed'));
}

/**
 * Customer Signup:
 * - Creates customer in Firestore `customers` collection
 * - Awards 2000 Welcome Gold Coins (₹200 discount value on min order ₹999)
 * - Sets initial lifetime stats
 */
export async function customerSignup({ name, email, phone, password }) {
  const customerId = `CUST-${Date.now().toString().slice(-6)}`;
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  const cleanEmail = email.toLowerCase().trim();

  const customerDocRef = doc(db, 'customers', customerId);
  const now = new Date().toISOString();

  const customerData = {
    customerId,
    name: name.trim(),
    email: cleanEmail,
    phone: cleanPhone,
    password, // Store hashed or test password
    goldCoins: 2000, // 1st Signup Welcome Bonus = 2000 Coins (₹200 on min ₹999 purchase)
    coinHistory: [
      {
        id: `TXN-${Date.now()}`,
        amount: 2000,
        type: 'CREDIT',
        title: 'Welcome Signup Bonus',
        date: now
      }
    ],
    lifetimeSpent: 0,
    ordersCount: 0,
    purchasedItems: [],
    sessionMinutes: 1, // tracking duration
    lastLoginAt: now,
    lastActiveAt: now,
    status: 'Active',
    hasSpunToday: false,
    createdAt: serverTimestamp()
  };

  try {
    await setDoc(customerDocRef, customerData);
  } catch (err) {
    console.warn("Firestore customer creation offline/fallback:", err);
  }

  // Also persist in localStorage for offline resiliency
  setCustomerSession({ ...customerData, createdAt: now });
  return customerData;
}

/**
 * Customer Login
 */
export async function customerLogin({ emailOrPhone, password }) {
  const cleanInput = emailOrPhone.toLowerCase().trim();
  
  // Try querying firestore
  try {
    const snap = await getDocs(collection(db, 'customers'));
    const foundDoc = snap.docs.find(d => {
      const data = d.data();
      return (data.email === cleanInput || data.phone === cleanInput) && data.password === password;
    });

    if (foundDoc) {
      const cust = { id: foundDoc.id, ...foundDoc.data() };
      const now = new Date().toISOString();
      
      // Update last active
      try {
        await updateDoc(doc(db, 'customers', foundDoc.id), {
          lastLoginAt: now,
          lastActiveAt: now
        });
      } catch(e) {}

      setCustomerSession({ ...cust, lastLoginAt: now, lastActiveAt: now });
      return cust;
    }
  } catch (err) {
    console.warn("Firestore login fallback check:", err);
  }

  // Check current session fallback if matching
  const current = getCurrentCustomer();
  if (current && (current.email === cleanInput || current.phone === cleanInput) && current.password === password) {
    setCustomerSession(current);
    return current;
  }

  throw new Error("Invalid phone/email or password.");
}

/**
 * Customer Logout
 */
export function customerLogout() {
  setCustomerSession(null);
}

/**
 * Update Customer Active Session Time (Heartbeat tracking)
 */
export async function trackCustomerHeartbeat(minutesToAdd = 1) {
  const cust = getCurrentCustomer();
  if (!cust?.customerId) return;

  const updatedMinutes = (cust.sessionMinutes || 0) + minutesToAdd;
  const now = new Date().toISOString();
  
  cust.sessionMinutes = updatedMinutes;
  cust.lastActiveAt = now;
  setCustomerSession(cust);

  try {
    await updateDoc(doc(db, 'customers', cust.customerId), {
      sessionMinutes: updatedMinutes,
      lastActiveAt: now
    });
  } catch (e) {}
}

/**
 * Update Wallet on purchase:
 * Every rupee spent = 1 Gold Coin added to wallet
 * If coins redeemed, deduct them.
 */
export async function recordCustomerPurchase(orderData) {
  const cust = getCurrentCustomer();
  if (!cust?.customerId) return;

  const earnedCoins = Math.floor(orderData.amount || 0); // ₹1 = 1 Gold Coin
  const usedCoins = orderData.coinsRedeemed || 0;
  const newBalance = Math.max(0, (cust.goldCoins || 0) - usedCoins + earnedCoins);

  const newHistory = [...(cust.coinHistory || [])];
  if (usedCoins > 0) {
    newHistory.unshift({
      id: `TXN-${Date.now()}-USE`,
      amount: usedCoins,
      type: 'DEBIT',
      title: `Redeemed for order #${orderData.orderId || ''}`,
      date: new Date().toISOString()
    });
  }
  if (earnedCoins > 0) {
    newHistory.unshift({
      id: `TXN-${Date.now()}-EARN`,
      amount: earnedCoins,
      type: 'CREDIT',
      title: `Earned from purchase (₹${orderData.amount})`,
      date: new Date().toISOString()
    });
  }

  const existingPurchases = cust.purchasedItems || [];
  const incomingItems = (orderData.items || []).map(i => i.title || i.name);
  const updatedPurchasedItems = Array.from(new Set([...existingPurchases, ...incomingItems]));

  cust.goldCoins = newBalance;
  cust.coinHistory = newHistory;
  cust.ordersCount = (cust.ordersCount || 0) + 1;
  cust.lifetimeSpent = (cust.lifetimeSpent || 0) + (orderData.amount || 0);
  cust.purchasedItems = updatedPurchasedItems;

  setCustomerSession(cust);

  try {
    await updateDoc(doc(db, 'customers', cust.customerId), {
      goldCoins: newBalance,
      coinHistory: newHistory,
      ordersCount: cust.ordersCount,
      lifetimeSpent: cust.lifetimeSpent,
      purchasedItems: updatedPurchasedItems
    });
  } catch (e) {}
}

/**
 * Spin & Win Reward Processing:
 * Stores exact timestamp of spin so exactly 24 hours lock is maintained
 */
export async function claimSpinReward(rewardCoins, rewardTitle) {
  const cust = getCurrentCustomer();
  if (!cust?.customerId) return false;

  const now = new Date();
  const nextSpinTime = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
  const newBalance = (cust.goldCoins || 0) + rewardCoins;
  const newHistory = [
    {
      id: `SPIN-${Date.now()}`,
      amount: rewardCoins,
      type: 'CREDIT',
      title: `Spin & Win: ${rewardTitle}`,
      date: now.toISOString()
    },
    ...(cust.coinHistory || [])
  ];

  cust.goldCoins = newBalance;
  cust.coinHistory = newHistory;
  cust.lastSpunAt = now.toISOString();
  cust.nextSpinAvailableAt = nextSpinTime;
  cust.hasSpunToday = true;
  setCustomerSession(cust);

  try {
    await updateDoc(doc(db, 'customers', cust.customerId), {
      goldCoins: newBalance,
      coinHistory: newHistory,
      lastSpunAt: now.toISOString(),
      nextSpinAvailableAt: nextSpinTime,
      hasSpunToday: true
    });
  } catch (e) {}

  return true;
}

/**
 * Update Customer Profile (Avatar DP, Name, etc.)
 */
export async function updateCustomerProfile({ avatarUrl, name }) {
  const cust = getCurrentCustomer();
  if (!cust?.customerId) return false;

  if (avatarUrl !== undefined) cust.avatar = avatarUrl;
  if (name !== undefined) cust.name = name.trim();

  setCustomerSession(cust);

  try {
    const updateData = {};
    if (avatarUrl !== undefined) updateData.avatar = avatarUrl;
    if (name !== undefined) updateData.name = name.trim();

    await updateDoc(doc(db, 'customers', cust.customerId), updateData);
  } catch (e) {
    console.error('Error updating customer profile in firestore:', e);
  }

  return cust;
}
export async function getAllCustomersForAdmin() {
  let customersList = [];
  try {
    const q = query(collection(db, 'customers'), orderBy('lastActiveAt', 'desc'));
    const snapshot = await getDocs(q);
    customersList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (err) {
    try {
      const snap = await getDocs(collection(db, 'customers'));
      customersList = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch(e) {
      const current = getCurrentCustomer();
      customersList = current ? [current] : [];
    }
  }

  // Also fetch live orders from 'orders' collection so all placed orders show up in Customers & Loyalty
  try {
    const ordersSnap = await getDocs(collection(db, 'orders'));
    const allOrders = ordersSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    const normalizePhone = (p) => String(p || '').replace(/\D/g, '').slice(-10);

    customersList = customersList.map(c => {
      const cPhone = normalizePhone(c.phone);
      const cEmail = String(c.email || '').trim().toLowerCase();

      const matchedOrders = allOrders.filter(o => {
        const oPhone = normalizePhone(o.customer?.phone || o.phone);
        const oEmail = String(o.customer?.email || o.email || '').trim().toLowerCase();
        return (cPhone && oPhone && cPhone === oPhone) || (cEmail && oEmail && cEmail === oEmail);
      });

      if (matchedOrders.length === 0) return c;

      const existingIds = new Set((c.orders || []).map(o => o.id || o.orderId));
      const mergedOrders = [...(c.orders || [])];
      for (const mo of matchedOrders) {
        if (!existingIds.has(mo.id)) {
          mergedOrders.push({
            id: mo.id,
            totalAmount: Number(mo.totalAmount || 0),
            items: mo.items || [],
            createdAt: mo.createdAt
          });
        }
      }

      const totalSpent = mergedOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
      const itemSet = new Set(c.purchasedItems || []);
      for (const o of mergedOrders) {
        for (const it of (o.items || [])) {
          const name = it.title || it.name;
          if (name) itemSet.add(name);
        }
      }

      return {
        ...c,
        orders: mergedOrders,
        totalSpent,
        purchasedItems: Array.from(itemSet)
      };
    });
  } catch (err) {
    console.warn('Could not merge live orders into customers CRM:', err);
  }

  return customersList;
}
