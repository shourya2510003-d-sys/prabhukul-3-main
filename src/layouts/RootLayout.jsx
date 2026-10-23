import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import ScrollToTop from '../components/common/ScrollToTop';
import GlobalAudioPlayer from '../components/common/GlobalAudioPlayer';
import MobileAppBottomBar from '../components/layout/MobileAppBottomBar';
import AppUpdateNotifier from '../components/common/AppUpdateNotifier';
import MobileAppAuthGate from '../components/common/MobileAppAuthGate';
import bgImg from '../assets/images/WhatsApp Image 2026-07-14 at 03.25.12.jpeg';
import { getCurrentCustomer } from '../services/customerAuth';
import { isMobileApp } from '../utils/platform';

export default function RootLayout() {
  const [syncTick, setSyncTick] = useState(0);
  const [customer, setCustomer] = useState(getCurrentCustomer());
  const isNative = isMobileApp();

  useEffect(() => {
    const handleSync = () => setSyncTick(t => t + 1);
    const handleAuth = () => setCustomer(getCurrentCustomer());

    window.addEventListener('pk_data_updated', handleSync);
    window.addEventListener('pk_customer_auth_changed', handleAuth);

    return () => {
      window.removeEventListener('pk_data_updated', handleSync);
      window.removeEventListener('pk_customer_auth_changed', handleAuth);
    };
  }, []);

  // ONLY for native mobile app: Require login/signup first before accessing full app!
  // On website: Normal open browsing continues as usual!
  if (isNative && !customer) {
    return (
      <div className="min-h-screen bg-[#FAF6F0]">
        <AppUpdateNotifier />
        <MobileAppAuthGate onAuthenticated={() => setCustomer(getCurrentCustomer())} />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen text-gray-900 selection:bg-primary-100 selection:text-primary-800 pb-16 lg:pb-0">
      <ScrollToTop />
      <GlobalAudioPlayer />
      <Navbar />
      <main
        className="flex-grow"
        style={{
          backgroundImage: `url(${bgImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <Outlet key={syncTick} />
      </main>
      <Footer />
      <MobileAppBottomBar />
      <AppUpdateNotifier />
    </div>
  );
}
