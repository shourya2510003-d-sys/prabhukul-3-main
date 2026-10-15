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

  const { 
    type = 'ENQUIRY',
    enquiryId, 
    categoryTitle, 
    name, 
    phone, 
    email, 
    city, 
    details,
    adminAlertPhone 
  } = req.body;

  try {
    const notifyPayload = {
      type,
      enquiryId,
      categoryTitle,
      name,
      phone,
      email,
      city,
      details,
      adminAlertPhone: adminAlertPhone || process.env.ADMIN_ALERT_PHONE || '',
      timestamp: new Date().toISOString()
    };

    console.log(`[ALERT] ${type} Received for Admin (${notifyPayload.adminAlertPhone}):`, notifyPayload);

    // 1. Optional Webhook (Discord, Slack, Zapier, Make, n8n)
    if (process.env.LEAD_WEBHOOK_URL) {
      await fetch(process.env.LEAD_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(notifyPayload)
      }).catch(err => console.error('Webhook error:', err));
    }

    // 2. Optional Fast2SMS / WhatsApp Gateway / Twilio integration if configured
    if (process.env.SMS_API_KEY && notifyPayload.adminAlertPhone) {
      const cleanAdminPhone = notifyPayload.adminAlertPhone.replace(/[^0-9]/g, '');
      const smsText = `🔔 PRABHUKUL ALERT: New ${type}! Name: ${name || 'User'}, Phone: ${phone || 'N/A'}, Details: ${categoryTitle}. Ref: ${enquiryId}`;
      
      // Fast2SMS API example
      fetch(`https://www.fast2sms.com/dev/bulkV2?authorization=${process.env.SMS_API_KEY}&route=q&message=${encodeURIComponent(smsText)}&language=english&flash=0&numbers=${cleanAdminPhone}`, {
        method: 'GET'
      }).catch(err => console.warn('SMS dispatch failed:', err));
    }

    return res.status(200).json({ 
      success: true, 
      message: 'Alert processed and notified to admin',
      recipientPhone: notifyPayload.adminAlertPhone
    });
  } catch (error) {
    console.error('Lead Notification Error:', error);
    return res.status(500).json({ error: error.message });
  }
}
