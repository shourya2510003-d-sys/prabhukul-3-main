const fs = require('fs');

let content = fs.readFileSync('src/pages/Checkout/index.jsx', 'utf8');

// Replace the totalAmount logic with subtotal + dynamic shipping
const totalLogicOld = `const totalAmount = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);`;
const totalLogicNew = `const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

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

  const totalAmount = subtotal + deliveryFee;`;

content = content.replace(totalLogicOld, totalLogicNew);

// Replace handlePayment entirely
const handlePaymentRegex = /const handlePayment = async \(\w+\) => \{[\s\S]*?rzp\.open\(\);\n\s*\}\n\s*\} catch \(error\) \{[\s\S]*?setLoading\(false\);\n\s*\}\n\s*\};/;
const newHandlePayment = `const handlePayment = async (e) => {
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

content = content.replace(handlePaymentRegex, newHandlePayment);

// Update HTML to show subtotal and shipping correctly
content = content.replace(/<div className="flex justify-between"><p>Subtotal<\/p><p>₹\{totalAmount\.toLocaleString\('en-IN'\)\}<\/p><\/div>/g, 
  '<div className="flex justify-between"><p>Subtotal</p><p>₹{subtotal.toLocaleString(\'en-IN\')}</p></div>');

content = content.replace(/<div className="flex justify-between"><p>Shipping \(Shadowfax\)<\/p><p className="text-green-600">Free<\/p><\/div>/, 
  `<div className="flex justify-between"><p>Shipping</p><p className={deliveryFee === 0 && subtotal > 399 ? "text-green-600" : ""}>{deliveryFee === 0 ? (subtotal > 399 ? "Free" : "Calculated at next step") : \`₹\${deliveryFee}\`}</p></div>`);

fs.writeFileSync('src/pages/Checkout/index.jsx', content);
