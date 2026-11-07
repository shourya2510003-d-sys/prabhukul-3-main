import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, Truck, CheckCircle, ShoppingCart, Package, Coins, Sparkles, Gift, Check, MessageCircle, Plus, Minus, Trash2 } from 'lucide-react';
import { getCart, clearCart, updateQuantity, removeFromCart } from '../../services/cart';
import { db } from '../../services/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { getCurrentCustomer, recordCustomerPurchase } from '../../services/customerAuth';
import { getAdminSettings } from '../../services/db';
import { getCartWhatsAppOrderUrl } from '../../services/whatsappService';
import { syncOrderToShiprocket } from '../../services/shiprocketService';

export default function Checkout() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [customer, setCustomer] = useState(getCurrentCustomer());
  const [applyCoins, setApplyCoins] = useState(false);
  
  const [formData, setFormData] = useState({
    name: customer?.name || '',
    email: customer?.email || '',
    phone: customer?.phone || '',
    address: '',
    city: '',
    state: '',
    pincode: ''
  });

  useEffect(() => {
    const refreshCart = () => setCartItems(getCart());
    refreshCart();
    window.addEventListener('cartUpdated', refreshCart);
    return () => window.removeEventListener('cartUpdated', refreshCart);
  }, []);

  const handleUpdateQty = (productId, newQty) => {
    if (newQty <= 0) {
      removeFromCart(productId);
    } else {
      updateQuantity(productId, newQty);
    }
    setCartItems(getCart());
  };

  const handleRemoveItem = (productId) => {
    removeFromCart(productId);
    setCartItems(getCart());
  };

  const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  let deliveryFee = 0;
  if (subtotal > 399) {
    deliveryFee = 0;
  } else {
    const stateName = formData.state?.toLowerCase().trim() || '';
    if (stateName === 'uttar pradesh' || stateName === 'up') {
      deliveryFee = 79;
    } else if (stateName) {
      deliveryFee = 149;
    } else {
      deliveryFee = 0; // Don't show until state is entered
    }
  }

  // Loyalty rules: 2000 coins = ₹200 discount on minimum purchase ₹999
  const isEligibleForCoinsDiscount = (customer?.goldCoins || 0) >= 2000 && subtotal >= 999;
  const discountAmount = (applyCoins && isEligibleForCoinsDiscount) ? 200 : 0;
  const totalAmount = Math.max(0, subtotal + deliveryFee - discountAmount);
  const coinsEarnedOnOrder = Math.floor(totalAmount);

  // Load Razorpay Script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => { document.body.removeChild(script); };
  }, []);

  const handlePayment = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Create order on backend
      let orderData;
      try {
        const orderRes = await fetch('http://localhost:4000/api/payment/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: totalAmount,
            customerDetails: formData,
            items: cartItems
          })
        });
        
        if (!orderRes.ok) {
          throw new Error('Backend responded with an error');
        }
        orderData = await orderRes.json();
      } catch (err) {
        console.error("Backend connection failed:", err);
        alert("Backend not reachable at localhost:4000. Please ensure your Node server is running. Proceeding with mock payment for testing.");
        
        // MOCK FALLBACK IF BACKEND IS DOWN (so they can still test UI)
        orderData = {
          orderId: 'mock_order_' + Date.now(),
          amount: totalAmount * 100,
          currency: 'INR',
          dbOrderId: 'db_mock_' + Date.now()
        };
      }

      if (!orderData.orderId && !orderData.amount) throw new Error('Failed to create order');

      // 2. Initialize Razorpay
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_1DP5mmOlF5G5ag', 
        amount: orderData.amount, 
        currency: orderData.currency || 'INR',
        name: 'Prabhukul Heritage',
        description: 'Payment for your spices',
        order_id: orderData.razorpayOrderId, // Works if passed from backend
        handler: async function (response) {
          try {
            // Verify on backend
            // Try backend first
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
            let savedFirebaseOrderDoc = null;
            try {
              savedFirebaseOrderDoc = await addDoc(collection(db, 'orders'), {
                customer: {
                  ...formData,
                  customerId: customer?.customerId || null
                },
                items: cartItems,
                subtotal,
                discountAmount,
                deliveryFee,
                totalAmount,
                coinsRedeemed: discountAmount > 0 ? 2000 : 0,
                coinsEarned: coinsEarnedOnOrder,
                paymentStatus: 'SUCCESS',
                shippingStatus: 'PENDING',
                razorpayPaymentId: response.razorpay_payment_id || 'mock_payment_id',
                createdAt: serverTimestamp()
              });
            } catch(firebaseErr) {
              console.error("Firebase order save failed:", firebaseErr);
            }

            // AUTOMATIC SHIPROCKET SYNC: Dispatch order directly to Shiprocket
            const newOrderId = savedFirebaseOrderDoc?.id || ('ORD-' + Date.now());
            try {
              syncOrderToShiprocket({
                id: newOrderId,
                customer: formData,
                items: cartItems,
                subtotal,
                discountAmount,
                deliveryFee,
                totalAmount,
                razorpayPaymentId: response.razorpay_payment_id || 'mock_payment_id'
              }).then(srResult => {
                if (srResult.success) {
                  console.log("Shiprocket Order auto-created:", srResult);
                } else {
                  console.warn("Shiprocket Auto-Sync Notice:", srResult.error);
                }
              }).catch(srErr => {
                console.warn("Shiprocket Auto-Sync network catch:", srErr);
              });
            } catch (autoSrErr) {
              console.warn("Shiprocket sync trigger failed:", autoSrErr);
            }

            // Sync with Customer Profile & Wallet Ledger
            const orderRefId = response.razorpay_payment_id || orderData.orderId || ('ORD-' + Date.now());
            try {
              await recordCustomerPurchase({
                orderId: orderRefId,
                amount: totalAmount,
                coinsRedeemed: discountAmount > 0 ? 2000 : 0,
                items: cartItems
              });
            } catch(recordErr) {
              console.warn("Failed recording customer purchase:", recordErr);
            }

            // Dispatch admin notification alert for new paid order
            const settings = getAdminSettings() || {};
            fetch('/api/enquiry-notify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                type: 'NEW_ORDER',
                enquiryId: orderRefId,
                categoryTitle: `New Order Received (₹${totalAmount})`,
                leadPriority: 'HOT',
                name: formData.name,
                phone: formData.phone,
                email: formData.email,
                city: formData.city,
                details: {
                  amount: totalAmount,
                  itemsCount: cartItems.length,
                  address: `${formData.address}, ${formData.city}, ${formData.pincode}`,
                  paymentStatus: 'PAID'
                },
                adminAlertPhone: settings.adminAlertPhone || ''
              })
            }).catch(err => console.log('Order notification dispatch error:', err));
          } catch (err) {
            console.log("Verify backend offline, proceeding on frontend");
          }
          clearCart();
          setSuccess(true);
          window.scrollTo(0,0);
        },
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone
        },
        theme: { color: '#8D1B1C' }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response){
         alert(response.error.description);
         setLoading(false);
      });
      rzp.open();
    } catch (error) {
      console.error(error);
      alert('Payment initialization failed: ' + error.message);
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>
        <h1 className="text-4xl font-serif font-bold text-[#2D0B0C] mb-3">Order Confirmed!</h1>
        <p className="text-gray-600 mb-4 max-w-md">Your payment was successful and your pure Hathras spices are being prepared for dispatch.</p>
        
        {customer && (
          <div className="mb-6 p-4 bg-gradient-to-r from-amber-50 to-amber-100 border border-[#E6B747]/60 rounded-2xl max-w-md text-left flex items-center gap-3">
            <Coins className="w-8 h-8 text-amber-500 fill-[#E6B747] shrink-0" />
            <div>
              <p className="text-xs font-bold text-[#8D1B1C]">🎉 +{coinsEarnedOnOrder} Gold Coins Earned!</p>
              <p className="text-[11px] text-gray-700">Added to your Prabhukul Loyalty Wallet (₹1 spent = 1 Coin).</p>
            </div>
          </div>
        )}

        <div className="flex gap-4">
          {customer && (
            <button onClick={() => navigate('/customer/profile')} className="border border-[#8D1B1C] text-[#8D1B1C] px-6 py-3 rounded-full font-bold hover:bg-[#FAF6F0] transition-colors">
              View Loyalty Wallet
            </button>
          )}
          <button onClick={() => navigate('/')} className="bg-[#8D1B1C] text-white px-8 py-3 rounded-full font-bold hover:bg-[#6c1415] transition-colors shadow-md">
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <ShoppingCart className="w-16 h-16 text-gray-300 mb-6" />
        <h1 className="text-3xl font-bold text-[#2D0B0C] mb-4">Your Cart is Empty</h1>
        <p className="text-gray-600 mb-8 max-w-md">Looks like you haven't added anything to your cart yet.</p>
        <button onClick={() => navigate('/shop')} className="bg-[#8D1B1C] text-white px-8 py-3 rounded-full font-bold hover:bg-[#6c1415] transition-colors">
          Browse Products
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF6F0] min-h-screen py-12">
      <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-12">
        
        {/* Checkout Form */}
        <div>
          <h2 className="text-3xl font-serif font-bold text-[#2D0B0C] mb-6">Secure Checkout</h2>
          
          {/* Customer Logged In status banner */}
          {customer ? (
            <div className="mb-6 p-4 bg-white rounded-2xl border border-[#E8DDD0] flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#8D1B1C] text-[#E6B747] font-bold flex items-center justify-center text-sm">
                  {customer.name?.charAt(0) || 'C'}
                </div>
                <div>
                  <p className="text-xs font-bold text-[#2D0B0C]">{customer.name}</p>
                  <p className="text-[11px] text-gray-500">{customer.phone || customer.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 rounded-full border border-[#E6B747]/40 text-xs font-bold text-[#8D1B1C]">
                <Coins className="w-3.5 h-3.5 text-amber-500 fill-[#E6B747]" />
                {(customer.goldCoins || 0).toLocaleString('en-IN')} Coins
              </div>
            </div>
          ) : (
            <div className="mb-6 p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl border border-[#E6B747]/50 flex items-center justify-between shadow-xs">
              <div>
                <p className="text-xs font-bold text-[#8D1B1C]">🎁 New Customer? Get ₹200 OFF!</p>
                <p className="text-[11px] text-gray-600">Register & claim 2,000 Gold Coins instantly.</p>
              </div>
              <Link to="/customer/login" className="px-3.5 py-1.5 bg-[#8D1B1C] text-white rounded-lg text-xs font-bold hover:bg-[#6c1415] transition-all">
                Login / Sign Up
              </Link>
            </div>
          )}

          <form onSubmit={handlePayment} className="space-y-6 bg-white p-8 rounded-2xl shadow-sm border border-[#F0E8DF]">
            <h3 className="font-bold text-[#8D1B1C] border-b pb-2">Shipping Details</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <input required value={formData.name} placeholder="Full Name" className="col-span-2 p-3 border rounded-xl" onChange={e => setFormData({...formData, name: e.target.value})} />
              <input required type="email" value={formData.email} placeholder="Email Address" className="p-3 border rounded-xl" onChange={e => setFormData({...formData, email: e.target.value})} />
              <input required type="tel" value={formData.phone} placeholder="Phone Number" className="p-3 border rounded-xl" onChange={e => setFormData({...formData, phone: e.target.value})} />
              <input required value={formData.address} placeholder="Full Address" className="col-span-2 p-3 border rounded-xl" onChange={e => setFormData({...formData, address: e.target.value})} />
              <input required value={formData.city} placeholder="City" className="p-3 border rounded-xl" onChange={e => setFormData({...formData, city: e.target.value})} />
              <input required value={formData.state} placeholder="State (e.g. Uttar Pradesh)" className="p-3 border rounded-xl" onChange={e => setFormData({...formData, state: e.target.value})} />
              <input required value={formData.pincode} placeholder="PIN Code" className="col-span-2 p-3 border rounded-xl" onChange={e => setFormData({...formData, pincode: e.target.value})} />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-[#8D1B1C] text-white py-4 rounded-xl font-bold text-lg hover:bg-[#6c1415] transition-all shadow-md mt-6 flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
            >
              {loading ? 'Processing...' : `Pay ₹${totalAmount.toLocaleString('en-IN')}`}
            </button>

            {/* Direct WhatsApp Instant Checkout Option */}
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-gray-200"></div>
              <span className="flex-shrink mx-4 text-xs font-bold text-gray-400 uppercase tracking-widest">OR</span>
              <div className="flex-grow border-t border-gray-200"></div>
            </div>

            <a
              href={getCartWhatsAppOrderUrl(cartItems, totalAmount, formData)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-[#25D366] hover:bg-[#1EBE5D] text-white py-3.5 rounded-xl font-bold text-base transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle className="w-5 h-5 fill-white text-[#25D366]" />
              <span>Complete Order via WhatsApp</span>
            </a>

            <div className="flex items-center justify-center gap-2 text-xs text-gray-500 mt-4">
              <Shield className="w-4 h-4 text-green-600" /> 100% Secure Payment via Razorpay or Direct WhatsApp Verification
            </div>
          </form>
        </div>

        {/* Order Summary */}
        <div>
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-[#F0E8DF] sticky top-24">
            <h3 className="font-bold text-[#8D1B1C] border-b pb-4 mb-6 flex items-center justify-between">
              <span>Order Summary</span>
              <span className="text-xs font-normal text-gray-500">
                {cartItems.reduce((acc, i) => acc + i.quantity, 0)} {cartItems.reduce((acc, i) => acc + i.quantity, 0) === 1 ? 'item' : 'items'}
              </span>
            </h3>
            <div className="space-y-4 mb-6 border-b pb-6">
              {cartItems.length === 0 ? (
                <div className="text-center py-8">
                  <Package className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-500 mb-3">Your cart is empty.</p>
                  <Link to="/shop" className="inline-block px-4 py-2 bg-[#8D1B1C] text-white text-xs font-bold rounded-lg hover:bg-[#6c1415] transition-all">
                    Continue Shopping
                  </Link>
                </div>
              ) : (
                cartItems.map((item, i) => (
                  <div key={item.id || i} className="flex justify-between items-center gap-3 p-2 rounded-xl hover:bg-[#FAF6F0]/60 transition-colors">
                    <div className="flex items-center gap-3.5 flex-1 min-w-0">
                      <div className="w-14 h-14 bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center shrink-0 border border-[#E8DDD0]">
                        {item.image ? (
                          <img loading="lazy" decoding="async" src={item.image} alt={item.name || item.title} className="w-full h-full object-cover" />
                        ) : (
                          <Package className="text-gray-400" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-xs sm:text-sm text-[#2D0B0C] truncate leading-tight">
                          {item.name || item.title}
                        </p>
                        <p className="text-[11px] text-gray-500 mt-0.5">₹{item.price} each</p>

                        {/* Interactive Quantity Stepper (+ / - / delete) */}
                        <div className="flex items-center gap-2 mt-2">
                          <div className="inline-flex items-center border border-[#D4A64A]/50 rounded-lg bg-white shadow-xs overflow-hidden">
                            <button
                              type="button"
                              onClick={() => handleUpdateQty(item.id, item.quantity - 1)}
                              title="Decrease quantity"
                              className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-[#FAF6F0] hover:text-[#8D1B1C] transition-colors cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-8 text-center text-xs font-bold text-[#2D0B0C] select-none">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleUpdateQty(item.id, item.quantity + 1)}
                              title="Increase quantity"
                              className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-[#FAF6F0] hover:text-[#8D1B1C] transition-colors cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.id)}
                            title="Remove item"
                            className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-bold text-sm sm:text-base text-[#8D1B1C]">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Loyalty Gold Coins Redemption Section */}
            <div className="mb-6 p-4 bg-gradient-to-br from-amber-50/60 to-[#FAF6F0] rounded-xl border border-[#E6B747]/40">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Coins className="w-4 h-4 text-amber-500 fill-[#E6B747]" />
                  <span className="text-xs font-bold text-[#2D0B0C]">Prabhukul Loyalty Coins</span>
                </div>
                {customer && (
                  <span className="text-[11px] text-gray-500 font-semibold">
                    Balance: {(customer.goldCoins || 0).toLocaleString('en-IN')}
                  </span>
                )}
              </div>

              {customer ? (
                isEligibleForCoinsDiscount ? (
                  <label className="flex items-start gap-3 mt-3 p-3 bg-white rounded-lg border border-[#E6B747] cursor-pointer hover:bg-amber-50/30 transition-colors">
                    <input
                      type="checkbox"
                      checked={applyCoins}
                      onChange={e => setApplyCoins(e.target.checked)}
                      className="mt-0.5 accent-[#8D1B1C] w-4 h-4 rounded"
                    />
                    <div className="flex-1 text-xs">
                      <p className="font-bold text-[#8D1B1C]">Redeem 2,000 Gold Coins (-₹200 OFF)</p>
                      <p className="text-[10px] text-gray-600">Applied to your total since order is above ₹999.</p>
                    </div>
                  </label>
                ) : (
                  <div className="mt-2 text-[11px] text-gray-600 leading-relaxed bg-white/70 p-2.5 rounded-lg border border-dashed border-[#E6B747]/60">
                    {(customer.goldCoins || 0) < 2000 ? (
                      <p>You need 2,000 Coins for ₹200 discount. Complete this order to earn +{coinsEarnedOnOrder} Coins!</p>
                    ) : (
                      <p>
                        🪙 <strong>Add ₹{(999 - subtotal).toLocaleString('en-IN')} more</strong> to unlock ₹200 discount using your 2,000 Gold Coins (min. order ₹999).
                      </p>
                    )}
                  </div>
                )
              ) : (
                <div className="mt-2 text-[11px] text-gray-600 bg-white/80 p-2.5 rounded-lg border border-dashed border-[#E6B747]/60">
                  <p>
                    <Link to="/customer/login" className="text-[#8D1B1C] font-bold underline">Login</Link> or{' '}
                    <Link to="/customer/signup" className="text-[#8D1B1C] font-bold underline">Register</Link> to use 2,000 welcome coins for ₹200 OFF on orders ₹999+.
                  </p>
                </div>
              )}
            </div>
            
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex justify-between"><p>Subtotal</p><p>₹{subtotal.toLocaleString('en-IN')}</p></div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <p className="flex items-center gap-1"><Sparkles className="w-3.5 h-3.5" /> 2,000 Coins Discount</p>
                  <p>-₹{discountAmount}</p>
                </div>
              )}
              <div className="flex justify-between"><p>Shipping</p><p className={deliveryFee === 0 && subtotal > 399 ? "text-green-600 font-semibold" : ""}>{deliveryFee === 0 ? (subtotal > 399 ? "Free" : "Calculated at next step") : `₹${deliveryFee}`}</p></div>
            </div>
            
            <div className="flex justify-between items-center mt-6 pt-6 border-t font-bold text-xl text-[#2D0B0C]">
              <p>Total</p>
              <p>₹{totalAmount.toLocaleString('en-IN')}</p>
            </div>

            {/* Coins Earning Indicator */}
            <div className="mt-4 p-2.5 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
                <Coins className="w-4 h-4 text-emerald-600" />
                <span>You will earn</span>
              </div>
              <span className="font-extrabold text-emerald-700">+{coinsEarnedOnOrder} Gold Coins</span>
            </div>

            <div className="mt-6 bg-gray-50 p-4 rounded-xl flex items-start gap-3">
               <Truck className="w-5 h-5 text-[#8D1B1C] shrink-0 mt-0.5" />
               <p className="text-xs text-gray-600 leading-relaxed">
                 We ship all orders via **Shadowfax Logistics**. You will receive an AWB tracking number once the payment is verified and the package is dispatched.
               </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
