export default async function handler(req, res) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, password, pickup_location, channel_id, orderData } = req.body;

  const srEmail = email || process.env.SHIPROCKET_EMAIL || "shreeprabhukul@gmail.com";
  const srPassword = password || process.env.SHIPROCKET_PASSWORD || "F@OR%Y175pMzbtCLx&Wcx&8#$tSxG6iH";
  const srPickup = pickup_location || process.env.SHIPROCKET_PICKUP_LOCATION || "Primary";
  const srChannelId = (channel_id && String(channel_id).length <= 8) ? channel_id : (process.env.SHIPROCKET_CHANNEL_ID || "8495085");

  if (!orderData) {
    return res.status(400).json({ error: 'Missing order data' });
  }

  try {
    // 1. Authenticate with Shiprocket (Standard external endpoint)
    const authRes = await fetch('https://apiv2.shiprocket.in/v1/external/auth/login', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ email: srEmail, password: srPassword })
    });

    const authData = await authRes.json();
    if (!authRes.ok || !authData.token) {
      const errMsg = authData.message || (authRes.status === 403 
        ? 'Access forbidden (403). Note: Shiprocket requires creating a dedicated API User under Shiprocket Dashboard > Settings > API > Add New API User.' 
        : 'Shiprocket authentication failed');
      return res.status(authRes.status || 400).json({ 
        success: false, 
        error: errMsg,
        status_code: authRes.status 
      });
    }

    const token = authData.token;

    // Calculate total weight based on items (default 0.25kg per unit, minimum 0.5kg)
    const totalUnits = (orderData.items || []).reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
    const calculatedWeight = Math.max(0.5, totalUnits * 0.25);

    // 2. Prepare adhoc order payload for Shiprocket
    const customerName = (orderData.customer?.name || "Customer").trim();
    const nameParts = customerName.split(/\s+/);
    const firstName = nameParts[0] || "Customer";
    const lastName = nameParts.slice(1).join(' ') || "";

    const cleanOrderNumber = String(orderData.id || Date.now()).replace(/[^a-zA-Z0-9_-]/g, '').substring(0, 40);
    const formattedDate = new Date().toISOString().substring(0, 10);

    const shiprocketOrder = {
      order_id: cleanOrderNumber,
      order_date: formattedDate,
      pickup_location: srPickup,
      channel_id: srChannelId,
      comment: "Prabhukul Pure Spices Hathras Order",
      billing_customer_name: firstName,
      billing_last_name: lastName,
      billing_address: orderData.customer?.address || "Address",
      billing_address_2: "",
      billing_city: orderData.customer?.city || "Hathras",
      billing_pincode: String(orderData.customer?.pincode || "204101"),
      billing_state: orderData.customer?.state || "Uttar Pradesh",
      billing_country: "India",
      billing_email: orderData.customer?.email || "prabhukulhathras@gmail.com",
      billing_phone: String(orderData.customer?.phone || "7017268682").replace(/[^0-9]/g, '').slice(-10),
      shipping_is_billing: true,
      order_items: (orderData.items && orderData.items.length > 0) ? orderData.items.map((item, idx) => ({
        name: String(item.name || item.title || 'Prabhukul Product').substring(0, 100),
        sku: String(item.id || item.productId || `PRB-${idx + 1}`),
        units: Number(item.quantity) || 1,
        selling_price: Number(item.price) || 0,
        discount: 0,
        tax: 0,
        hsn: ""
      })) : [{
        name: "Prabhukul Special Spices",
        sku: "PRB-01",
        units: 1,
        selling_price: Number(orderData.totalAmount) || 0,
        discount: 0,
        tax: 0,
        hsn: ""
      }],
      payment_method: (orderData.paymentMethod === 'COD' || orderData.paymentMethod === 'Cash on Delivery') ? "COD" : "Prepaid",
      shipping_charges: Number(orderData.deliveryFee || 0),
      giftwrap_charges: 0,
      transaction_charges: 0,
      total_discount: Number(orderData.discountAmount || 0),
      sub_total: Number(orderData.totalAmount || 0),
      length: 12,
      breadth: 10,
      height: 8,
      weight: calculatedWeight
    };

    // 3. Create Adhoc Order in Shiprocket
    const orderRes = await fetch('https://apiv2.shiprocket.in/v1/external/orders/create/adhoc', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(shiprocketOrder)
    });

    const orderResult = await orderRes.json();

    if (!orderRes.ok) {
      return res.status(orderRes.status || 400).json({
        success: false,
        error: orderResult.message || 'Failed to create order on Shiprocket',
        details: orderResult
      });
    }

    return res.status(200).json({ 
      success: true, 
      shiprocket_response: orderResult,
      shiprocketOrderId: orderResult.order_id,
      shipmentId: orderResult.shipment_id,
      awbCode: orderResult.awb_code || orderResult.shipment_id
    });

  } catch (error) {
    console.error('Shiprocket API Error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}
