const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin/Orders/index.jsx', 'utf8');

// Also need to import getAdminSettings to get the credentials
const importFix = `import { db } from '../../../services/firebase';
import { collection, getDocs, orderBy, query, updateDoc, doc } from 'firebase/firestore';
import { getAdminSettings } from '../../../services/db';`;

content = content.replace(`import { db } from '../../../services/firebase';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';`, importFix);

const oldShip = `  const handleCreateShipment = async (orderId) => {
    alert("Automatic Shiprocket creation requires a deployed backend. Currently, please log in to your Shiprocket panel to manually fulfill this order.");
  };`;

const newShip = `  const handleCreateShipment = async (orderId) => {
    const settings = getAdminSettings() || {};
    if (!settings.shiprocketEmail || !settings.shiprocketPassword) {
      alert("Please configure Shiprocket Email and Password in Admin Settings first.");
      return;
    }

    const orderData = orders.find(o => o.id === orderId);
    if (!orderData) return;

    try {
      const res = await fetch('/api/shiprocket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: settings.shiprocketEmail,
          password: settings.shiprocketPassword,
          orderData
        })
      });

      const data = await res.json();
      if (data.success) {
        const shipmentId = data.shiprocket_response?.shipment_id || data.shiprocket_response?.order_id;
        
        // Update order status in Firebase
        try {
           await updateDoc(doc(db, 'orders', orderId), {
             shippingStatus: 'SHIPPED',
             awbNumber: shipmentId
           });
        } catch(e) {}
        
        alert(\`Shiprocket Shipment Created Successfully! ID: \${shipmentId}\`);
        fetchOrders();
      } else {
        alert("Shiprocket Error: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      alert('Failed to connect to Shiprocket API: ' + err.message);
    }
  };`;

content = content.replace(oldShip, newShip);
fs.writeFileSync('src/pages/Admin/Orders/index.jsx', content);
