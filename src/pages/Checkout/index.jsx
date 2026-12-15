import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, Truck, CheckCircle, ShoppingCart, Package, Coins, Sparkles, Gift, Check, MessageCircle, Plus, Minus, Trash2, Lock, CreditCard, Smartphone, Building, Wallet, AlertCircle, FileText } from 'lucide-react';
import InvoiceModal from '../../components/common/InvoiceModal';
import { getCart, clearCart, updateQuantity, removeFromCart } from '../../services/cart';
import { db } from '../../services/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { getCurrentCustomer, recordCustomerPurchase } from '../../services/customerAuth';
import { getAdminSettings } from '../../services/db';
import { getCartWhatsAppOrderUrl } from '../../services/whatsappService';
import { syncOrderToShiprocket } from '../../services/shiprocketService';
import { evaluateOffers } from '../../services/offerApi';
import { 
  GPayIcon, PhonePeIcon, PaytmIcon, UpiGenericIcon, 
  VisaIcon, MastercardIcon, RuPayIcon, 
  HdfcIcon, SbiIcon, IciciIcon, AxisIcon, 
  AmazonPayIcon, MobikwikIcon 
} from '../../components/common/PaymentIcons';

export default function Checkout() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [customer, setCustomer] = useState(getCurrentCustomer());
  const [applyCoins, setApplyCoins] = useState(false);
  const [offerEvaluation, setOfferEvaluation] = useState(null);
  const [selectedMethod, setSelectedMethod] = useState('upi'); // 'upi', 'card', 'netbanking', 'wallet'
  const [selectedSubMethod, setSelectedSubMethod] = useState(''); // e.g. 'google_pay', 'phonepe', 'hdfc', etc.
  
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
    const refreshCart = () => {
      const items = getCart();
      setCartItems(items);
      if (items.length > 0) {
        evaluateOffers({ items, customer, shippingState: formData.state })
          .then(res => setOfferEvaluation(res))
          .catch(() => setOfferEvaluation(null));
      }
    };
    refreshCart();
    window.addEventListener('cartUpdated', refreshCart);
    return () => window.removeEventListener('cartUpdated', refreshCart);
  }, [formData.state]);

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

  let standardDeliveryFee = 0;
  if (subtotal > 399) {
    standardDeliveryFee = 0;
  } else {
    const stateName = formData.state?.toLowerCase().trim() || '';
    if (stateName === 'uttar pradesh' || stateName === 'up') {
      standardDeliveryFee = 79;
    } else if (stateName) {
      standardDeliveryFee = 149;
    } else {
      standardDeliveryFee = 0; // Don't show until state is entered
    }
  }

  // Loyalty rules: 2000 coins = ₹200 discount on minimum purchase ₹999
  const isEligibleForCoinsDiscount = (customer?.goldCoins || 0) >= 2000 && subtotal >= 999;
  const coinsDiscount = (applyCoins && isEligibleForCoinsDiscount) ? 200 : 0;
  const smartOfferDiscount = offerEvaluation ? Math.round(offerEvaluation.totalDiscountPaise / 100) : 0;
  const discountAmount = Math.max(coinsDiscount, smartOfferDiscount);
  
  // Authoritative Delivery Fee
  const deliveryFee = offerEvaluation ? Math.round(offerEvaluation.shippingPaise / 100) : standardDeliveryFee;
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

  // Common finalize order helper (used for both Online & COD)
  const finalizeOrderPlacement = async ({ paymentId, method, paymentStatus }) => {
    const orderRefId = paymentId || ('ORD-' + Date.now());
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
        paymentMethod: method,
        paymentStatus: paymentStatus,
        shippingStatus: 'PENDING',
        razorpayPaymentId: paymentId || null,
        createdAt: serverTimestamp()
      });
    } catch(firebaseErr) {
      console.error("Firebase order save failed:", firebaseErr);
    }

    // AUTOMATIC SHIPROCKET SYNC: Dispatch order directly to Shiprocket
    const newOrderId = savedFirebaseOrderDoc?.id || orderRefId;
    try {
      syncOrderToShiprocket({
        id: newOrderId,
        customer: formData,
        items: cartItems,
        subtotal,
        discountAmount,
        deliveryFee,
        totalAmount,
        paymentMethod: method,
        razorpayPaymentId: paymentId || 'COD'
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
    try {
      await recordCustomerPurchase({
        orderId: newOrderId,
        amount: totalAmount,
        coinsRedeemed: discountAmount > 0 ? 2000 : 0,
        items: cartItems
      });
    } catch(recordErr) {
      console.warn("Failed recording customer purchase:", recordErr);
    }

    // Dispatch admin notification alert
    const settings = getAdminSettings() || {};
    fetch('/api/enquiry-notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'NEW_ORDER',
        enquiryId: newOrderId,
        categoryTitle: `New Order Received (${method}: ₹${totalAmount})`,
        leadPriority: 'HOT',
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        city: formData.city,
        details: {
          amount: totalAmount,
          itemsCount: cartItems.length,
          address: `${formData.address}, ${formData.city}, ${formData.pincode}`,
          paymentStatus: paymentStatus,
          paymentMethod: method
        },
        adminAlertPhone: settings.adminAlertPhone || ''
      })
    }).catch(err => console.log('Order notification dispatch error:', err));

    setConfirmedOrder({
      id: newOrderId,
      invoiceNumber: `INV-PRB-${String(newOrderId).substring(0, 8).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      customer: { ...formData },
      items: [...cartItems],
      totalAmount,
      paymentStatus,
      paymentMethod: method
    });
    clearCart();
    setSuccess(true);
    setLoading(false);
    window.scrollTo(0, 0);
  };

  const handleCheckoutSubmit = async (e, overrideMethod = null, overrideSubMethod = null) => {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
    }
    
    // Check if required address fields are filled
    if (!formData.name || !formData.phone || !formData.address || !formData.pincode) {
      alert("Please fill in your delivery details (Name, Phone, Address, and Pincode) first.");
      const firstInput = document.querySelector('input[required]');
      if (firstInput) firstInput.focus();
      return;
    }

    const effectiveMethod = overrideMethod || selectedMethod;
    const effectiveSubMethod = overrideSubMethod || selectedSubMethod;

    if (overrideMethod) setSelectedMethod(overrideMethod);
    if (overrideSubMethod) setSelectedSubMethod(overrideSubMethod);

    setLoading(true);

    // ONLINE (Razorpay flow)
    try {
      let orderData;
      try {
        const orderRes = await fetch('http://localhost:4000/api/payment/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: totalAmount,
            customerDetails: formData,
            items: cartItems,
            coinsRedeemed: (applyCoins && isEligibleForCoinsDiscount) ? 2000 : 0,
            coinsDiscount: (applyCoins && isEligibleForCoinsDiscount) ? 200 : 0
          })
        });
        
        if (orderRes.ok) {
          orderData = await orderRes.json();
        }
      } catch (err) {
        console.warn("Backend local port offline, fallback to frontend checkout");
      }

      if (!orderData) {
        orderData = {
          orderId: 'ORD_' + Date.now(),
          amount: totalAmount * 100,
          currency: 'INR'
        };
      }

      // Configure prefill options based on chosen method/sub-method
      const prefillConfig = {
        name: formData.name,
        email: formData.email,
        contact: formData.phone,
      };

      if (effectiveMethod) {
        prefillConfig.method = effectiveMethod;
        if (effectiveMethod === 'netbanking' && effectiveSubMethod && ['HDFC', 'SBIN', 'ICIC', 'UTIB'].includes(effectiveSubMethod)) {
          prefillConfig.bank = effectiveSubMethod;
        } else if (effectiveMethod === 'wallet' && effectiveSubMethod) {
          prefillConfig.wallet = effectiveSubMethod;
        }
      }

      // Initialize Razorpay
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_1DP5mmOlF5G5ag', 
        amount: orderData.amount, 
        currency: orderData.currency || 'INR',
        name: 'Prabhukul Heritage',
        description: 'Pure Hathras Hing & Heritage Spices',
        image: 'https://www.prabhukul.com/favicon.png',
        order_id: orderData.razorpayOrderId,
        handler: async function (response) {
          await finalizeOrderPlacement({
            paymentId: response.razorpay_payment_id || 'mock_payment_id',
            method: 'ONLINE',
            paymentStatus: 'SUCCESS'
          });
        },
        prefill: prefillConfig,
        theme: { 
          color: '#8D1B1C',
          backdrop_color: 'rgba(15, 17, 17, 0.70)'
        },
        modal: {
          confirm_close: true,
          animation: true
        }
      };

      if (typeof window.Razorpay !== 'function') {
        throw new Error('Razorpay secure checkout is loading. Please check your internet connection or retry in a few seconds.');
      }

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response){
         alert(response.error?.description || "Payment failed");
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

        <div className="flex flex-wrap items-center justify-center gap-3">
          {confirmedOrder && (
            <button
              onClick={() => setShowInvoiceModal(true)}
              className="bg-[#2D0B0C] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#3E0F12] transition-all cursor-pointer shadow-md flex items-center gap-2"
            >
              <FileText className="w-4 h-4 text-[#E6B747]" /> View / Download Invoice
            </button>
          )}
          <button
            onClick={() => navigate('/profile')}
            className="bg-white border border-[#8D1B1C] text-[#8D1B1C] px-6 py-3 rounded-xl font-bold hover:bg-[#FAF6F0] transition-all cursor-pointer"
          >
            My Orders & Invoices
          </button>
          <button 
            onClick={() => navigate('/home')} 
            className="bg-[#8D1B1C] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#6c1415] transition-all cursor-pointer shadow-md"
          >
            Continue Shopping
          </button>
        </div>

        {showInvoiceModal && (
          <InvoiceModal order={confirmedOrder} onClose={() => setShowInvoiceModal(false)} />
        )}
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <ShoppingCart className="w-16 h-16 text-gray-400 mb-4" />
        <h2 className="text-2xl font-serif font-bold text-[#2D0B0C] mb-2">Your Cart is Empty</h2>
        <p className="text-gray-600 mb-6">Looks like you haven't added any premium Hing yet.</p>
        <button onClick={() => navigate('/shop')} className="bg-[#8D1B1C] text-white px-8 py-3 rounded-xl font-bold hover:bg-[#6c1415] transition-all cursor-pointer">
          Explore Hathras Hing Products
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#F0F2F2] min-h-screen py-6 sm:py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Amazon-style clean Header */}
        <div className="mb-6 pb-4 border-b border-[#D5D9D9] flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F1111] flex items-center gap-2">
              <span>Checkout</span>
              <span className="text-[#565959] font-normal text-base sm:text-lg">
                ({cartItems.reduce((acc, item) => acc + item.quantity, 0)} {cartItems.reduce((acc, item) => acc + item.quantity, 0) === 1 ? 'item' : 'items'})
              </span>
            </h1>
            <p className="text-xs text-[#565959] mt-0.5">Safe &amp; encrypted transaction powered by Razorpay</p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[#007600] font-semibold bg-emerald-50 px-3 py-1.5 rounded-md border border-emerald-200">
            <Lock className="w-3.5 h-3.5" />
            <span>100% Secure</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Main Content: Steps 1 & 2 */}
          <div className="lg:col-span-8 space-y-4">
            
            {/* Step 1: Account / Sign In status */}
            <div className="bg-white rounded-lg border border-[#D5D9D9] p-4 sm:p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#0F1111] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#0F1111]">
                      {customer ? 'Account & Loyalty Coins' : 'Sign In / Account'}
                    </h3>
                    {customer ? (
                      <p className="text-xs text-[#565959] mt-0.5">
                        Logged in as <strong className="text-[#0F1111]">{customer.name}</strong> ({customer.phone || customer.email})
                      </p>
                    ) : (
                      <p className="text-xs text-[#565959] mt-0.5">
                        Checking out as Guest. Have an account or want ₹200 off?
                      </p>
                    )}
                  </div>
                </div>

                {customer ? (
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 rounded-full border border-amber-300 text-xs font-bold text-[#8D1B1C]">
                    <Coins className="w-3.5 h-3.5 text-amber-600 fill-amber-400" />
                    <span>{(customer.goldCoins || 0).toLocaleString('en-IN')} Coins</span>
                  </div>
                ) : (
                  <Link 
                    to="/customer/login" 
                    className="text-xs font-bold text-[#007185] hover:text-[#C7511F] hover:underline shrink-0"
                  >
                    Sign In
                  </Link>
                )}
              </div>
            </div>

            {/* Step 2: Delivery & Shipping Address */}
            <div className="bg-white rounded-lg border border-[#D5D9D9] p-4 sm:p-6 shadow-2xs">
              <div className="flex items-start gap-3 mb-4 pb-3 border-b border-[#E7E7E7]">
                <span className="w-6 h-6 rounded-full bg-[#0F1111] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#0F1111]">Delivery Address</h3>
                  <p className="text-xs text-[#565959]">Enter where you want Prabhukul to dispatch your package</p>
                </div>
              </div>

              <form onSubmit={handleCheckoutSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#0F1111] mb-1">Full Name</label>
                    <input 
                      required 
                      value={formData.name} 
                      placeholder="e.g. Ramesh Kumar" 
                      className="w-full px-3 py-2 bg-white border border-[#888C8C] rounded-md text-sm text-[#0F1111] placeholder-[#888C8C] focus:outline-none focus:border-[#e77600] focus:ring-1 focus:ring-[#e77600]" 
                      onChange={e => setFormData({...formData, name: e.target.value})} 
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0F1111] mb-1">Mobile Number (for delivery updates)</label>
                    <input 
                      required 
                      type="tel" 
                      value={formData.phone} 
                      placeholder="+91 98765 43210" 
                      className="w-full px-3 py-2 bg-white border border-[#888C8C] rounded-md text-sm text-[#0F1111] placeholder-[#888C8C] focus:outline-none focus:border-[#e77600] focus:ring-1 focus:ring-[#e77600]" 
                      onChange={e => setFormData({...formData, phone: e.target.value})} 
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0F1111] mb-1">Email Address</label>
                    <input 
                      required 
                      type="email" 
                      value={formData.email} 
                      placeholder="ramesh@gmail.com" 
                      className="w-full px-3 py-2 bg-white border border-[#888C8C] rounded-md text-sm text-[#0F1111] placeholder-[#888C8C] focus:outline-none focus:border-[#e77600] focus:ring-1 focus:ring-[#e77600]" 
                      onChange={e => setFormData({...formData, email: e.target.value})} 
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#0F1111] mb-1">Flat, House no., Building, Street</label>
                    <input 
                      required 
                      value={formData.address} 
                      placeholder="e.g. 102 Krishna Tower, Civil Lines" 
                      className="w-full px-3 py-2 bg-white border border-[#888C8C] rounded-md text-sm text-[#0F1111] placeholder-[#888C8C] focus:outline-none focus:border-[#e77600] focus:ring-1 focus:ring-[#e77600]" 
                      onChange={e => setFormData({...formData, address: e.target.value})} 
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0F1111] mb-1">Town / City</label>
                    <input 
                      required 
                      value={formData.city} 
                      placeholder="e.g. Kanpur" 
                      className="w-full px-3 py-2 bg-white border border-[#888C8C] rounded-md text-sm text-[#0F1111] placeholder-[#888C8C] focus:outline-none focus:border-[#e77600] focus:ring-1 focus:ring-[#e77600]" 
                      onChange={e => setFormData({...formData, city: e.target.value})} 
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0F1111] mb-1">State</label>
                    <input 
                      required 
                      value={formData.state} 
                      placeholder="e.g. Uttar Pradesh" 
                      className="w-full px-3 py-2 bg-white border border-[#888C8C] rounded-md text-sm text-[#0F1111] placeholder-[#888C8C] focus:outline-none focus:border-[#e77600] focus:ring-1 focus:ring-[#e77600]" 
                      onChange={e => setFormData({...formData, state: e.target.value})} 
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#0F1111] mb-1">6 Digits PIN Code</label>
                    <input 
                      required 
                      value={formData.pincode} 
                      placeholder="e.g. 204101" 
                      className="w-full sm:w-1/2 px-3 py-2 bg-white border border-[#888C8C] rounded-md text-sm text-[#0F1111] placeholder-[#888C8C] focus:outline-none focus:border-[#e77600] focus:ring-1 focus:ring-[#e77600]" 
                      onChange={e => setFormData({...formData, pincode: e.target.value})} 
                    />
                  </div>
                </div>

                {/* Step 3: Payment Options Supported via Razorpay */}
                <div className="pt-3 border-t border-[#E7E7E7] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0F1111] uppercase tracking-wider">
                      Accepted Payment Modes (Online Prepaid)
                    </span>
                    <span className="text-[10.5px] font-semibold text-[#007600] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      100% Secure via Razorpay
                    </span>
                  </div>

                  {/* Payment Methods Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setSelectedMethod(selectedMethod === 'upi' ? null : 'upi')}
                      className={`p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer flex items-center justify-between gap-2 shadow-2xs hover:shadow-xs ${
                        selectedMethod === 'upi'
                          ? 'border-[#8D1B1C] bg-gradient-to-br from-[#8D1B1C]/8 to-amber-500/5 ring-2 ring-[#8D1B1C]/25'
                          : 'border-[#D5D9D9] bg-white hover:border-[#8D1B1C]/40'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          selectedMethod === 'upi' ? 'bg-[#8D1B1C] text-white shadow-xs' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                        }`}>
                          <Smartphone className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <p className={`font-bold text-xs ${selectedMethod === 'upi' ? 'text-[#8D1B1C]' : 'text-[#0F1111]'}`}>UPI</p>
                            <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100/70 px-1.5 py-0.2 rounded-full">FAST</span>
                          </div>
                          <p className="text-[10px] text-[#565959] leading-tight mt-0.5">GPay, PhonePe, Paytm</p>
                        </div>
                      </div>
                      <span className={`text-[11px] font-bold transition-transform duration-200 ${selectedMethod === 'upi' ? 'text-[#8D1B1C] rotate-180' : 'text-gray-400'}`}>▼</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedMethod(selectedMethod === 'card' ? null : 'card')}
                      className={`p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer flex items-center justify-between gap-2 shadow-2xs hover:shadow-xs ${
                        selectedMethod === 'card'
                          ? 'border-[#8D1B1C] bg-gradient-to-br from-[#8D1B1C]/8 to-amber-500/5 ring-2 ring-[#8D1B1C]/25'
                          : 'border-[#D5D9D9] bg-white hover:border-[#8D1B1C]/40'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          selectedMethod === 'card' ? 'bg-[#8D1B1C] text-white shadow-xs' : 'bg-blue-50 text-blue-700 border border-blue-100'
                        }`}>
                          <CreditCard className="w-4 h-4" />
                        </div>
                        <div>
                          <p className={`font-bold text-xs ${selectedMethod === 'card' ? 'text-[#8D1B1C]' : 'text-[#0F1111]'}`}>Cards</p>
                          <p className="text-[10px] text-[#565959] leading-tight mt-0.5">Visa, Master, RuPay</p>
                        </div>
                      </div>
                      <span className={`text-[11px] font-bold transition-transform duration-200 ${selectedMethod === 'card' ? 'text-[#8D1B1C] rotate-180' : 'text-gray-400'}`}>▼</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedMethod(selectedMethod === 'netbanking' ? null : 'netbanking')}
                      className={`p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer flex items-center justify-between gap-2 shadow-2xs hover:shadow-xs ${
                        selectedMethod === 'netbanking'
                          ? 'border-[#8D1B1C] bg-gradient-to-br from-[#8D1B1C]/8 to-amber-500/5 ring-2 ring-[#8D1B1C]/25'
                          : 'border-[#D5D9D9] bg-white hover:border-[#8D1B1C]/40'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          selectedMethod === 'netbanking' ? 'bg-[#8D1B1C] text-white shadow-xs' : 'bg-amber-50 text-amber-700 border border-amber-100'
                        }`}>
                          <Building className="w-4 h-4" />
                        </div>
                        <div>
                          <p className={`font-bold text-xs ${selectedMethod === 'netbanking' ? 'text-[#8D1B1C]' : 'text-[#0F1111]'}`}>Net Banking</p>
                          <p className="text-[10px] text-[#565959] leading-tight mt-0.5">50+ Indian Banks</p>
                        </div>
                      </div>
                      <span className={`text-[11px] font-bold transition-transform duration-200 ${selectedMethod === 'netbanking' ? 'text-[#8D1B1C] rotate-180' : 'text-gray-400'}`}>▼</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedMethod(selectedMethod === 'wallet' ? null : 'wallet')}
                      className={`p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer flex items-center justify-between gap-2 shadow-2xs hover:shadow-xs ${
                        selectedMethod === 'wallet'
                          ? 'border-[#8D1B1C] bg-gradient-to-br from-[#8D1B1C]/8 to-amber-500/5 ring-2 ring-[#8D1B1C]/25'
                          : 'border-[#D5D9D9] bg-white hover:border-[#8D1B1C]/40'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          selectedMethod === 'wallet' ? 'bg-[#8D1B1C] text-white shadow-xs' : 'bg-purple-50 text-purple-700 border border-purple-100'
                        }`}>
                          <Wallet className="w-4 h-4" />
                        </div>
                        <div>
                          <p className={`font-bold text-xs ${selectedMethod === 'wallet' ? 'text-[#8D1B1C]' : 'text-[#0F1111]'}`}>Wallets</p>
                          <p className="text-[10px] text-[#565959] leading-tight mt-0.5">Amazon Pay, Mobikwik</p>
                        </div>
                      </div>
                      <span className={`text-[11px] font-bold transition-transform duration-200 ${selectedMethod === 'wallet' ? 'text-[#8D1B1C] rotate-180' : 'text-gray-400'}`}>▼</span>
                    </button>
                  </div>

                  {/* Dynamic Dropdown Accordion Panel for Selected Method */}
                  {selectedMethod && (
                    <div className="p-4 bg-gradient-to-br from-amber-50/40 via-white to-stone-50 rounded-2xl border border-amber-200/60 shadow-xs space-y-3 animate-fadeIn">
                      {selectedMethod === 'upi' && (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between border-b border-stone-200/70 pb-2">
                            <span className="text-xs font-bold text-[#2D0B0C] flex items-center gap-1.5">
                              <Smartphone className="w-4 h-4 text-[#8D1B1C]" />
                              Fast UPI &amp; Instant QR Scan
                            </span>
                            <span className="text-[10px] text-emerald-800 font-bold bg-emerald-100/80 px-2.5 py-0.5 rounded-full border border-emerald-300/60">
                              0% Gateway Surcharge
                            </span>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-[11px]">
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleCheckoutSubmit(e, 'upi', 'google_pay'); }}
                              className="p-3 rounded-xl bg-white border border-stone-200 flex items-center gap-3 text-stone-800 shadow-3xs hover:border-[#4285F4] hover:shadow-xs hover:bg-blue-50/30 transition-all cursor-pointer text-left active:scale-[0.98] group"
                            >
                              <div className="w-8 h-8 rounded-lg bg-stone-50 border border-stone-100 flex items-center justify-center shrink-0 group-hover:bg-white">
                                <GPayIcon className="w-5 h-5 shrink-0" />
                              </div>
                              <div>
                                <span className="font-bold text-xs text-stone-900 block">Google Pay</span>
                                <span className="text-[9.5px] text-stone-500">Tap to Pay</span>
                              </div>
                            </button>

                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleCheckoutSubmit(e, 'upi', 'phonepe'); }}
                              className="p-3 rounded-xl bg-white border border-stone-200 flex items-center gap-3 text-stone-800 shadow-3xs hover:border-[#5F259F] hover:shadow-xs hover:bg-purple-50/30 transition-all cursor-pointer text-left active:scale-[0.98] group"
                            >
                              <div className="w-8 h-8 rounded-lg bg-stone-50 border border-stone-100 flex items-center justify-center shrink-0 group-hover:bg-white">
                                <PhonePeIcon className="w-5 h-5 shrink-0" />
                              </div>
                              <div>
                                <span className="font-bold text-xs text-stone-900 block">PhonePe</span>
                                <span className="text-[9.5px] text-stone-500">Tap to Pay</span>
                              </div>
                            </button>

                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleCheckoutSubmit(e, 'upi', 'paytm'); }}
                              className="p-3 rounded-xl bg-white border border-stone-200 flex items-center gap-2.5 text-stone-800 shadow-3xs hover:border-[#002970] hover:shadow-xs hover:bg-sky-50/30 transition-all cursor-pointer text-left active:scale-[0.98] group"
                            >
                              <div className="h-8 px-1 rounded-lg bg-stone-50 border border-stone-100 flex items-center justify-center shrink-0 group-hover:bg-white">
                                <PaytmIcon className="w-8 h-5 shrink-0" />
                              </div>
                              <div>
                                <span className="font-bold text-xs text-stone-900 block">Paytm UPI</span>
                                <span className="text-[9.5px] text-stone-500">Tap to Pay</span>
                              </div>
                            </button>

                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleCheckoutSubmit(e, 'upi', 'upi_generic'); }}
                              className="p-3 rounded-xl bg-white border border-stone-200 flex items-center gap-2.5 text-stone-800 shadow-3xs hover:border-[#007600] hover:shadow-xs hover:bg-emerald-50/30 transition-all cursor-pointer text-left active:scale-[0.98] group"
                            >
                              <div className="h-8 px-1 rounded-lg bg-stone-50 border border-stone-100 flex items-center justify-center shrink-0 group-hover:bg-white">
                                <UpiGenericIcon className="w-7 h-5 shrink-0" />
                              </div>
                              <div>
                                <span className="font-bold text-xs text-stone-900 block">Any UPI / QR</span>
                                <span className="text-[9.5px] text-emerald-700 font-semibold">Scan QR Code</span>
                              </div>
                            </button>
                          </div>
                          <p className="text-[10.5px] text-stone-600 flex items-center gap-1.5 bg-stone-100/70 p-2 rounded-lg">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
                            <span>Click any option above to launch Razorpay UPI directly or scan the live QR code on your phone.</span>
                          </p>
                        </div>
                      )}

                      {selectedMethod === 'card' && (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between border-b border-stone-200/70 pb-2">
                            <span className="text-xs font-bold text-[#2D0B0C] flex items-center gap-1.5">
                              <CreditCard className="w-4 h-4 text-[#8D1B1C]" />
                              Credit &amp; Debit Cards
                            </span>
                            <span className="text-[10px] text-stone-600 font-semibold bg-stone-100 px-2 py-0.5 rounded">
                              RBI 3D Secure 2.0 Compliant
                            </span>
                          </div>
                          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-[10.5px]">
                            <div className="p-2 rounded-xl bg-white border border-stone-200 flex items-center justify-center gap-1.5 shadow-3xs">
                              <VisaIcon className="w-8 h-4.5" />
                            </div>
                            <div className="p-2 rounded-xl bg-white border border-stone-200 flex items-center justify-center gap-1.5 shadow-3xs">
                              <MastercardIcon className="w-7 h-4.5" />
                            </div>
                            <div className="p-2 rounded-xl bg-white border border-stone-200 flex items-center justify-center gap-1.5 shadow-3xs">
                              <RuPayIcon className="w-8 h-4.5" />
                            </div>
                            {['Amex', 'Diners', 'Corporate'].map((brand) => (
                              <div key={brand} className="p-2 text-center rounded-xl bg-white border border-stone-200 font-bold text-stone-800 text-[11px] flex items-center justify-center shadow-3xs">
                                {brand}
                              </div>
                            ))}
                          </div>
                          <p className="text-[10.5px] text-stone-600 bg-stone-100/70 p-2 rounded-lg">
                            All major Indian and international Visa, MasterCard, RuPay cards accepted with instant banking OTP.
                          </p>
                        </div>
                      )}

                      {selectedMethod === 'netbanking' && (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between border-b border-stone-200/70 pb-2">
                            <span className="text-xs font-bold text-[#2D0B0C] flex items-center gap-1.5">
                              <Building className="w-4 h-4 text-[#8D1B1C]" />
                              Select Bank for Instant Net Banking
                            </span>
                            <span className="text-[10px] text-stone-600 font-semibold bg-stone-100 px-2 py-0.5 rounded">50+ Indian Banks</span>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-[11px]">
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleCheckoutSubmit(e, 'netbanking', 'HDFC'); }}
                              className="p-2.5 rounded-xl bg-white border border-stone-200 flex items-center gap-2.5 text-stone-800 shadow-3xs hover:border-[#004C8F] hover:shadow-xs hover:bg-blue-50/20 transition-all cursor-pointer text-left active:scale-[0.98]"
                            >
                              <HdfcIcon className="w-5 h-5 shrink-0" />
                              <span className="font-bold text-xs truncate">HDFC Bank</span>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleCheckoutSubmit(e, 'netbanking', 'SBIN'); }}
                              className="p-2.5 rounded-xl bg-white border border-stone-200 flex items-center gap-2.5 text-stone-800 shadow-3xs hover:border-[#280071] hover:shadow-xs hover:bg-sky-50/20 transition-all cursor-pointer text-left active:scale-[0.98]"
                            >
                              <SbiIcon className="w-5 h-5 shrink-0" />
                              <span className="font-bold text-xs truncate">State Bank of India</span>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleCheckoutSubmit(e, 'netbanking', 'ICIC'); }}
                              className="p-2.5 rounded-xl bg-white border border-stone-200 flex items-center gap-2.5 text-stone-800 shadow-3xs hover:border-[#B02A30] hover:shadow-xs hover:bg-red-50/20 transition-all cursor-pointer text-left active:scale-[0.98]"
                            >
                              <IciciIcon className="w-5 h-5 shrink-0" />
                              <span className="font-bold text-xs truncate">ICICI Bank</span>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleCheckoutSubmit(e, 'netbanking', 'UTIB'); }}
                              className="p-2.5 rounded-xl bg-white border border-stone-200 flex items-center gap-2.5 text-stone-800 shadow-3xs hover:border-[#97144D] hover:shadow-xs hover:bg-pink-50/20 transition-all cursor-pointer text-left active:scale-[0.98]"
                            >
                              <AxisIcon className="w-5 h-5 shrink-0" />
                              <span className="font-bold text-xs truncate">Axis Bank</span>
                            </button>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10.5px]">
                            {['Kotak Mahindra Bank', 'Punjab National Bank', 'Bank of Baroda', 'All Other Indian Banks'].map((bank) => (
                              <button
                                key={bank}
                                type="button"
                                onClick={(e) => { e.stopPropagation(); handleCheckoutSubmit(e, 'netbanking', bank); }}
                                className="p-2 rounded-xl bg-white border border-stone-200 font-semibold text-stone-700 text-[10.5px] truncate text-center shadow-3xs hover:border-stone-400 hover:bg-stone-50 transition-all cursor-pointer active:scale-[0.98]"
                              >
                                {bank}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {selectedMethod === 'wallet' && (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between border-b border-stone-200/70 pb-2">
                            <span className="text-xs font-bold text-[#2D0B0C] flex items-center gap-1.5">
                              <Wallet className="w-4 h-4 text-[#8D1B1C]" />
                              Select Digital Wallet
                            </span>
                            <span className="text-[10px] text-emerald-800 font-bold bg-emerald-100/80 px-2 py-0.5 rounded">
                              Instant Direct Debit
                            </span>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-[11px]">
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleCheckoutSubmit(e, 'wallet', 'amazonpay'); }}
                              className="p-2.5 rounded-xl bg-white border border-stone-200 flex items-center gap-2.5 text-stone-800 shadow-3xs hover:border-[#FF9900] hover:shadow-xs hover:bg-amber-50/20 transition-all cursor-pointer text-left active:scale-[0.98]"
                            >
                              <AmazonPayIcon className="w-7 h-5 shrink-0" />
                              <span className="font-bold text-xs">Amazon Pay</span>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleCheckoutSubmit(e, 'wallet', 'mobikwik'); }}
                              className="p-2.5 rounded-xl bg-white border border-stone-200 flex items-center gap-2.5 text-stone-800 shadow-3xs hover:border-[#00A0E3] hover:shadow-xs hover:bg-sky-50/20 transition-all cursor-pointer text-left active:scale-[0.98]"
                            >
                              <MobikwikIcon className="w-5 h-5 shrink-0" />
                              <span className="font-bold text-xs">Mobikwik</span>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleCheckoutSubmit(e, 'wallet', 'freecharge'); }}
                              className="p-2.5 rounded-xl bg-white border border-stone-200 flex items-center justify-center text-stone-800 shadow-3xs font-bold text-xs text-[#0F1111] hover:border-orange-400 hover:bg-orange-50/20 transition-all cursor-pointer active:scale-[0.98]"
                            >
                              Freecharge
                            </button>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleCheckoutSubmit(e, 'wallet', 'airtel'); }}
                              className="p-2.5 rounded-xl bg-white border border-stone-200 flex items-center justify-center text-stone-800 shadow-3xs font-bold text-xs text-[#E40000] hover:border-red-400 hover:bg-red-50/20 transition-all cursor-pointer active:scale-[0.98]"
                            >
                              Airtel Money
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Explicit COD Notice */}
                  <div className="p-2.5 bg-amber-50/70 border border-amber-200 rounded-lg flex items-center gap-2 text-[11px] text-[#8D1B1C]">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span><strong>Note:</strong> We accept online prepaid payments only. Cash on Delivery (COD) is not available.</span>
                  </div>
                </div>

                {/* Primary Amazon-Style Yellow CTA Button */}
                <div className="pt-2">
                  <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full bg-[#FFD814] hover:bg-[#F7CA00] active:bg-[#F0B800] border border-[#FCD200] text-[#0F1111] py-3 rounded-full font-semibold text-sm sm:text-base shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {loading ? 'Processing Order...' : `Pay ₹${totalAmount.toLocaleString('en-IN')} via ${selectedMethod === 'upi' ? 'UPI' : selectedMethod === 'card' ? 'Card' : selectedMethod === 'netbanking' ? 'Net Banking' : 'Wallet'} (Razorpay)`}
                  </button>
                  <p className="text-[11px] text-center text-[#565959] mt-2">
                    By placing your order, you agree to Prabhukul's privacy notice and terms of sale.
                  </p>
                </div>
              </form>
            </div>

            {/* Alternative: Order via WhatsApp */}
            <div className="bg-white rounded-lg border border-[#D5D9D9] p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 shrink-0">
                  <MessageCircle className="w-5 h-5 fill-emerald-600 text-white" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-[#0F1111]">Prefer ordering directly on WhatsApp?</h4>
                  <p className="text-[11px] text-[#565959]">Send your cart items to our official support team</p>
                </div>
              </div>
              <a
                href={getCartWhatsAppOrderUrl(cartItems, totalAmount, formData)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-4 py-2 bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-400 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 shrink-0"
              >
                <span>Chat &amp; Order</span>
              </a>
            </div>

          </div>

          {/* Right Sidebar: Amazon-style Order Summary */}
          <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
            
            {/* Price Box */}
            <div className="bg-white rounded-lg border border-[#D5D9D9] p-4 sm:p-5 shadow-2xs">
              
              <button 
                type="button"
                onClick={handleCheckoutSubmit}
                disabled={loading}
                className="w-full mb-3 bg-[#FFD814] hover:bg-[#F7CA00] active:bg-[#F0B800] border border-[#FCD200] text-[#0F1111] py-2.5 rounded-full font-bold text-sm shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {loading ? 'Processing...' : `Place your order`}
              </button>

              <h3 className="text-base font-bold text-[#0F1111] pb-2 border-b border-[#E7E7E7]">
                Order Summary
              </h3>

              <div className="py-3 space-y-2 text-xs text-[#565959]">
                <div className="flex justify-between">
                  <span>Items ({cartItems.reduce((acc, item) => acc + item.quantity, 0)}):</span>
                  <span className="text-[#0F1111] font-medium">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#007600] font-semibold">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> 2,000 Coins Discount:
                    </span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Delivery:</span>
                  <span className={deliveryFee === 0 && subtotal > 399 ? "text-[#007600] font-bold" : "text-[#0F1111] font-medium"}>
                    {deliveryFee === 0 ? (subtotal > 399 ? "FREE" : "₹0") : `₹${deliveryFee}`}
                  </span>
                </div>

                {subtotal > 399 && (
                  <p className="text-[10.5px] text-[#007600] font-medium">
                    ✓ Your order qualifies for FREE Delivery
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-[#E7E7E7] flex justify-between items-baseline">
                <span className="text-base font-bold text-[#B12704]">Order Total:</span>
                <span className="text-xl font-bold text-[#B12704]">₹{totalAmount.toLocaleString('en-IN')}</span>
              </div>

              {/* Loyalty Reward highlight */}
              <div className="mt-3 p-2 bg-emerald-50/70 border border-emerald-200 rounded-md flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5 text-[#007600] font-semibold">
                  <Coins className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                  <span>Coins earned on order:</span>
                </div>
                <span className="font-bold text-[#007600]">+{coinsEarnedOnOrder} Coins</span>
              </div>

              {/* Gold Coins Promotion block */}
              <div className="mt-3 pt-3 border-t border-[#E7E7E7]">
                {customer ? (
                  isEligibleForCoinsDiscount ? (
                    <label className="flex items-start gap-2.5 p-2.5 bg-amber-50/50 rounded-md border border-amber-200 cursor-pointer hover:bg-amber-50 transition-colors">
                      <input
                        type="checkbox"
                        checked={applyCoins}
                        onChange={e => setApplyCoins(e.target.checked)}
                        className="mt-0.5 accent-[#8D1B1C] w-4 h-4 rounded"
                      />
                      <div className="text-xs">
                        <p className="font-bold text-[#0F1111]">Redeem 2,000 Coins (-₹200)</p>
                        <p className="text-[10px] text-[#565959]">Applied for order above ₹999</p>
                      </div>
                    </label>
                  ) : (
                    <div className="text-[11px] text-[#565959] bg-stone-50 p-2.5 rounded-md border border-stone-200">
                      {(customer.goldCoins || 0) < 2000 ? (
                        <p>You have {(customer.goldCoins || 0).toLocaleString('en-IN')} Coins. Earn +{coinsEarnedOnOrder} on this order!</p>
                      ) : (
                        <p>
                          🪙 Add <strong>₹{(999 - subtotal).toLocaleString('en-IN')}</strong> more for ₹200 OFF using 2,000 Coins.
                        </p>
                      )}
                    </div>
                  )
                ) : (
                  <div className="text-[11px] text-[#565959] bg-amber-50/50 p-2.5 rounded-md border border-amber-200">
                    <p>
                      🎁 <Link to="/customer/login" className="text-[#007185] font-bold hover:underline">Sign in</Link> or{' '}
                      <Link to="/customer/signup" className="text-[#007185] font-bold hover:underline">Register</Link> to get 2,000 welcome coins for ₹200 OFF on ₹999+.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Review Items Card */}
            <div className="bg-white rounded-lg border border-[#D5D9D9] p-4 shadow-2xs">
              <h4 className="text-xs font-bold text-[#0F1111] uppercase tracking-wider mb-2.5">
                Review Items in Cart
              </h4>
              <div className="divide-y divide-[#E7E7E7] max-h-72 overflow-y-auto pr-1">
                {cartItems.map(item => (
                  <div key={item.id} className="py-2.5 flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div className="w-12 h-12 bg-[#F7F7F7] rounded border border-[#E7E7E7] overflow-hidden shrink-0 flex items-center justify-center">
                        {item.image ? (
                          <img
                            loading="lazy"
                            decoding="async"
                            src={item.image}
                            alt={item.name || item.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              if (e.target.src !== window.location.origin + '/assets/images/logo.png') {
                                e.target.src = '/assets/images/logo.png';
                              }
                            }}
                          />
                        ) : (
                          <Package className="w-5 h-5 text-gray-400" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-xs text-[#0F1111] truncate">{item.name || item.title}</p>
                        <p className="text-[11px] text-[#565959]">Qty: {item.quantity}</p>
                        
                        {/* Compact Qty Stepper */}
                        <div className="flex items-center gap-1.5 mt-1">
                          <button
                            type="button"
                            onClick={() => handleUpdateQty(item.id, item.quantity - 1)}
                            className="w-5 h-5 rounded border border-[#D5D9D9] bg-[#F0F2F2] hover:bg-[#E3E6E6] text-xs flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-2.5 h-2.5" />
                          </button>
                          <span className="text-[11px] font-bold text-[#0F1111] px-1">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => handleUpdateQty(item.id, item.quantity + 1)}
                            className="w-5 h-5 rounded border border-[#D5D9D9] bg-[#F0F2F2] hover:bg-[#E3E6E6] text-xs flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-2.5 h-2.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.id)}
                            className="ml-2 text-[10px] text-[#007185] hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-xs text-[#B12704]">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery badge */}
            <div className="bg-white rounded-lg border border-[#D5D9D9] p-3 text-xs text-[#565959] flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-[#007600] shrink-0" />
              <span>Dispatched via Shiprocket. Tracking link sent on SMS &amp; WhatsApp.</span>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
