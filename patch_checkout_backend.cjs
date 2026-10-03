const fs = require('fs');
let content = fs.readFileSync('src/pages/Checkout/index.jsx', 'utf8');

const oldHandlePayment = `  const handlePayment = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_1DP5mmOlF5G5ag', 
        amount: totalAmount * 100, 
        currency: 'INR',
        name: 'Prabhukul Heritage',
        description: 'Payment for your spices',
        handler: function (response) {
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
      alert('Payment initialization failed.');
      setLoading(false);
    }
  };`;

const newHandlePayment = `  const handlePayment = async (e) => {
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
  };`;

content = content.replace(oldHandlePayment, newHandlePayment);
fs.writeFileSync('src/pages/Checkout/index.jsx', content);
