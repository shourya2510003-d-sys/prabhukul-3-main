export default async function handler(req, res) {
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

  const { enquiryId, categoryTitle, name, phone, email, city, details } = req.body;

  // Telegram bot notification or Webhook or Email can be dispatched here if env variables exist
  try {
    const notifyPayload = {
      enquiryId,
      categoryTitle,
      name,
      phone,
      email,
      city,
      details,
      timestamp: new Date().toISOString()
    };

    console.log('Production Lead Received:', notifyPayload);

    // Optional webhook forwarding if configured
    if (process.env.LEAD_WEBHOOK_URL) {
      await fetch(process.env.LEAD_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(notifyPayload)
      }).catch(err => console.error('Webhook error:', err));
    }

    return res.status(200).json({ success: true, message: 'Lead notified' });
  } catch (error) {
    console.error('Lead Notification Error:', error);
    return res.status(500).json({ error: error.message });
  }
}
