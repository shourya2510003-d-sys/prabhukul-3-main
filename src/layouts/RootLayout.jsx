import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import ScrollToTop from '../components/common/ScrollToTop';
import GlobalAudioPlayer from '../components/common/GlobalAudioPlayer';
import MobileAppBottomBar from '../components/layout/MobileAppBottomBar';
import bgImg from '../assets/images/WhatsApp Image 2026-07-14 at 03.25.12.jpeg';

export default function RootLayout() {
  const [syncTick, setSyncTick] = useState(0);
  useEffect(() => {
    const handleSync = () => setSyncTick(t => t + 1);
    window.addEventListener('pk_data_updated', handleSync);
    return () => window.removeEventListener('pk_data_updated', handleSync);
  }, []);
  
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
    </div>
  );
}
