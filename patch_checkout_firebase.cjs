const fs = require('fs');

let content = fs.readFileSync('src/pages/Checkout/index.jsx', 'utf8');

// Add Firebase imports if not there
if (!content.includes('import { db }')) {
  content = content.replace(
    "import { getCart, clearCart } from '../../services/cart';",
    "import { getCart, clearCart } from '../../services/cart';\nimport { db } from '../../services/firebase';\nimport { collection, addDoc, serverTimestamp } from 'firebase/firestore';"
  );
}

// In the Razorpay success handler, we should save to Firebase
const oldVerify = `await fetch('http://localhost:4000/api/payment/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id || 'mock_payment_id',
                razorpay_order_id: response.razorpay_order_id || orderData.orderId,
                razorpay_signature: response.razorpay_signature || 'mock_signature',
                dbOrderId: orderData.dbOrderId
              })
            });`;

const newVerify = `// Try backend first
            try {
              await fetch('http://localhost:4000/api/payment/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpay_payment_id: response.razorpay_payment_id || 'mock_payment_id',
                  razorpay_order_id: response.razorpay_order_id || orderData.orderId,
                  razorpay_signature: response.razorpay_signature || 'mock_signature',
                  dbOrderId: orderData.dbOrderId
                })
              });
            } catch(e) {
              console.warn("Backend unavailable, saving order directly to Firebase");
            }
            
            // ALWAYS save to Firebase so admin can see it on production
            try {
              await addDoc(collection(db, 'orders'), {
                customer: formData,
                items: cartItems,
                totalAmount,
                paymentStatus: 'SUCCESS',
                shippingStatus: 'PENDING',
                razorpayPaymentId: response.razorpay_payment_id || 'mock_payment_id',
                createdAt: serverTimestamp()
              });
            } catch(firebaseErr) {
              console.error("Firebase order save failed:", firebaseErr);
            }`;

content = content.replace(oldVerify, newVerify);
fs.writeFileSync('src/pages/Checkout/index.jsx', content);
