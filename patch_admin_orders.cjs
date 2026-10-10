const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin/Orders/index.jsx', 'utf8');

const importReplacement = `import React, { useState, useEffect } from 'react';
import { Package, Truck, Search, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { db } from '../../../services/firebase';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';`;

content = content.replace("import React, { useState, useEffect } from 'react';\nimport { Package, Truck, Search, CheckCircle, Clock, AlertCircle } from 'lucide-react';", importReplacement);

const oldFetch = `  const fetchOrders = async () => {
    try {
      const res = await fetch('http://localhost:4000/api/orders');
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error('Failed to fetch orders', err);
    } finally {
      setLoading(false);
    }
  };`;

const newFetch = `  const fetchOrders = async () => {
    try {
      const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setOrders(data);
    } catch (err) {
      console.error('Failed to fetch orders', err);
      // Fallback if index missing or offline
      try {
        const snapshot = await getDocs(collection(db, 'orders'));
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setOrders(data);
      } catch(e) {}
    } finally {
      setLoading(false);
    }
  };`;

content = content.replace(oldFetch, newFetch);

const oldShip = `  const handleCreateShipment = async (orderId) => {
    try {
      const res = await fetch('http://localhost:4000/api/shipping/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId })
      });
      const data = await res.json();
      if (data.success) {
        alert(\`Shiprocket Shipment Created! AWB/Order ID: \${data.awbNumber}\`);
        fetchOrders(); // refresh list
      }
    } catch (err) {
      alert('Failed to create shipment');
    }
  };`;

const newShip = `  const handleCreateShipment = async (orderId) => {
    alert("Automatic Shiprocket creation requires a deployed backend. Currently, please log in to your Shiprocket panel to manually fulfill this order.");
  };`;

content = content.replace(oldShip, newShip);

// fix order id display which might be a string in Firebase
content = content.replace(/order\.id\.toString\(\)\.padStart\(4, '0'\)/g, "order.id.substring(0, 6).toUpperCase()");

fs.writeFileSync('src/pages/Admin/Orders/index.jsx', content);
