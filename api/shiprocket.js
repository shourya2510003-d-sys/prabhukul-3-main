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

  const { email, password, orderData } = req.body;

  if (!email || !password || !orderData) {
    return res.status(400).json({ error: 'Missing Shiprocket credentials or order data' });
  }

  try {
    // 1. Authenticate with Shiprocket
    const authRes = await fetch('https://apiv2.shiprocket.in/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const authData = await authRes.json();
    if (!authRes.ok || !authData.token) {
      throw new Error(authData.message || 'Shiprocket authentication failed');
    }

    const token = authData.token;

    // 2. Create Custom Order Payload for Shiprocket
    const shiprocketOrder = {
      order_id: orderData.id,
      order_date: new Date().toISOString().substring(0, 10),
      pickup_location: "Primary",
      channel_id: "",
      comment: "Prabhukul Order",
      billing_customer_name: orderData.customer?.name?.split(' ')[0] || "Customer",
      billing_last_name: orderData.customer?.name?.split(' ').slice(1).join(' ') || "",
      billing_address: orderData.customer?.address || "Address",
      billing_city: orderData.customer?.city || "City",
      billing_pincode: orderData.customer?.pincode || "110001",
      billing_state: orderData.customer?.state || "State",
      billing_country: "India",
      billing_email: orderData.customer?.email || "test@test.com",
      billing_phone: orderData.customer?.phone || "9999999999",
      shipping_is_billing: true,
      order_items: orderData.items?.map(item => ({
        name: item.name,
        sku: item.id.toString(),
        units: item.quantity,
        selling_price: item.price,
        discount: 0,
        tax: 0,
        hsn: ""
      })) || [{
        name: "Prabhukul Products",
        sku: "PRB-01",
        units: 1,
        selling_price: orderData.totalAmount,
        discount: 0,
        tax: 0,
        hsn: ""
      }],
      payment_method: "Prepaid",
      shipping_charges: 0,
      giftwrap_charges: 0,
      transaction_charges: 0,
      total_discount: 0,
      sub_total: orderData.totalAmount,
      length: 10,
      breadth: 10,
      height: 10,
      weight: 0.5
    };

    // 3. Create Order in Shiprocket
    const orderRes = await fetch('https://apiv2.shiprocket.in/v1/orders/create/adhoc', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(shiprocketOrder)
    });

    const orderResult = await orderRes.json();

    if (!orderRes.ok) {
      throw new Error(orderResult.message || 'Failed to create order on Shiprocket');
    }

    return res.status(200).json({ success: true, shiprocket_response: orderResult });

  } catch (error) {
    console.error('Shiprocket Error:', error);
    return res.status(500).json({ error: error.message });
  }
}
