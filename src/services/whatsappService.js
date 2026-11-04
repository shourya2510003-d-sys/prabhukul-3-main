import { getAdminSettings } from './db';

/**
 * Get configured WhatsApp phone number for orders
 */
export function getWhatsAppNumber() {
  const settings = getAdminSettings();
  let rawPhone = settings?.whatsappNumber || settings?.adminAlertPhone || settings?.contactInfo?.phone || '+91 70172 68682';
  // Strip non-digits
  const digits = rawPhone.replace(/\D/g, '');
  // Ensure country code 91 if 10 digits
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

/**
 * Generate 1-Click WhatsApp Direct Order Link for a Single Product
 */
export function getProductWhatsAppOrderUrl(product, quantity = 1) {
  const phone = getWhatsAppNumber();
  const totalPrice = (Number(product.price) || 0) * quantity;
  
  const message = `Namaste Prabhukul! 🙏
I would like to order:
• Product: *${product.title}*
• Quantity: *${quantity}*
• Price: *₹${totalPrice}*

Product Link: https://prabhukul.in/product/${product.id}

Please confirm availability and share payment/delivery details. Thank you!`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

/**
 * Generate 1-Click WhatsApp Direct Order Link for Full Cart
 */
export function getCartWhatsAppOrderUrl(cartItems, totalAmount, customerDetails = {}) {
  const phone = getWhatsAppNumber();
  
  let itemsList = '';
  cartItems.forEach((item, idx) => {
    itemsList += `${idx + 1}. *${item.name || item.title}* (Qty: ${item.quantity}) - ₹${item.price * item.quantity}\n`;
  });

  let customerInfo = '';
  if (customerDetails.name) {
    customerInfo = `\n*Delivery Details:*\n• Name: ${customerDetails.name}\n• Phone: ${customerDetails.phone || 'N/A'}\n• Address: ${customerDetails.address || ''}, ${customerDetails.city || ''} ${customerDetails.pincode || ''}\n`;
  }

  const message = `Namaste Prabhukul! 🙏
I want to place an order via WhatsApp:

*Items:*
${itemsList}
*Total Amount:* ₹${totalAmount.toLocaleString('en-IN')}
${customerInfo}
Please send payment link (UPI / QR / Bank) and dispatch timeline. Thank you!`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
