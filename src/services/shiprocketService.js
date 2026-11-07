import { doc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import { getAdminSettings } from './db';

/**
 * Dispatches an order to Shiprocket either during automated checkout or on manual admin retry.
 * @param {Object} orderData Full order details (id, customer, items, totalAmount, deliveryFee, etc.)
 * @returns {Promise<{success: boolean, shipmentId?: string, orderId?: string, error?: string}>}
 */
export async function syncOrderToShiprocket(orderData) {
  if (!orderData || !orderData.id) {
    return { success: false, error: 'Invalid order data provided' };
  }

  const settings = getAdminSettings() || {};
  const srEmail = settings.shiprocketEmail || "shreeprabhukul@gmail.com";
  const srPassword = settings.shiprocketPassword || "F@OR%Y175pMzbtCLx&Wcx&8#$tSxG6iH";
  const srPickup = settings.shiprocketPickupLocation || "Primary";
  const srChannelId = (settings.shiprocketChannelId && settings.shiprocketChannelId.length <= 8) ? settings.shiprocketChannelId : "8495085";

  try {
    const res = await fetch('/api/shiprocket', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: srEmail,
        password: srPassword,
        pickup_location: srPickup,
        channel_id: srChannelId,
        orderData
      })
    });

    const data = await res.json();

    if (data.success && data.shiprocket_response) {
      const srOrderId = data.shiprocketOrderId || data.shiprocket_response?.order_id;
      const srShipmentId = data.shipmentId || data.shiprocket_response?.shipment_id;
      const awb = data.awbCode || srShipmentId?.toString() || srOrderId?.toString() || 'SR_CONFIRMED';

      // Update Firebase order document
      try {
        await updateDoc(doc(db, 'orders', orderData.id), {
          shippingStatus: 'SHIPPED',
          awbNumber: awb,
          shiprocketOrderId: srOrderId,
          shiprocketShipmentId: srShipmentId,
          shiprocketSyncedAt: new Date().toISOString(),
          shiprocketError: null
        });
      } catch (fbErr) {
        console.warn('Firebase order status update warning:', fbErr);
      }

      return {
        success: true,
        orderId: srOrderId,
        shipmentId: srShipmentId,
        awb
      };
    } else {
      const errMsg = data.error || 'Failed to dispatch order to Shiprocket';
      // Record failure state on order for admin visibility
      try {
        await updateDoc(doc(db, 'orders', orderData.id), {
          shiprocketError: errMsg,
          shiprocketSyncAttemptedAt: new Date().toISOString()
        });
      } catch (e) {}

      return {
        success: false,
        error: errMsg
      };
    }
  } catch (netErr) {
    console.error('Shiprocket dispatch network exception:', netErr);
    return {
      success: false,
      error: netErr.message || 'Network error calling Shiprocket proxy'
    };
  }
}
