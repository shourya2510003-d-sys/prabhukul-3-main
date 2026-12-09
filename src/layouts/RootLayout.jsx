import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import GoogleReviews from '../components/sections/GoogleReviews';
import Footer from '../components/layout/Footer';
import ScrollToTop from '../components/common/ScrollToTop';
import Snowfall from '../components/common/Snowfall';
import GlobalAudioPlayer from '../components/common/GlobalAudioPlayer';
import MobileAppBottomBar from '../components/layout/MobileAppBottomBar';
import AppUpdateNotifier from '../components/common/AppUpdateNotifier';
import MobileAppAuthGate from '../components/common/MobileAppAuthGate';
import WebsiteAIAssistant from '../components/common/WebsiteAIAssistant';
import WelcomeLoginPopup from '../components/common/WelcomeLoginPopup';
import bgImg from '../assets/images/WhatsApp Image 2026-07-14 at 03.25.12.jpeg';
import { getCurrentCustomer } from '../services/customerAuth';
import { isMobileApp } from '../utils/platform';
import { trackPageView, initVisitorHeartbeat } from '../services/trafficTracker';

export default function RootLayout() {
  const [customer, setCustomer] = useState(getCurrentCustomer());
  const isNative = isMobileApp();
  const location = useLocation();

  // Track real-time page views and live visitor heartbeat on route changes
  useEffect(() => {
    trackPageView(location.pathname);
    const stopHeartbeat = initVisitorHeartbeat(location.pathname);
    return () => stopHeartbeat();
  }, [location.pathname]);

  useEffect(() => {
    const handleAuth = () => setCustomer(getCurrentCustomer());
    window.addEventListener('pk_customer_auth_changed', handleAuth);
    return () => window.removeEventListener('pk_customer_auth_changed', handleAuth);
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
    <div className="flex flex-col min-h-screen text-gray-900 selection:bg-primary-100 selection:text-primary-800">
      {!location.pathname.startsWith('/admin') && <Snowfall />}
      <ScrollToTop />
      <GlobalAudioPlayer />
      <Navbar />
      <main
        className="flex-grow pb-16 lg:pb-0"
        style={{
          backgroundImage: `url(${bgImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'repeat-y',
        }}
      >
        <Outlet />
      </main>
      <GoogleReviews />
      <Footer />
      <MobileAppBottomBar />
      <WebsiteAIAssistant />
      <AppUpdateNotifier />
      <WelcomeLoginPopup />
    </div>
  );
}
