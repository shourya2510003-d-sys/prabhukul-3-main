import { Outlet, Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import ScrollToTop from '../components/common/ScrollToTop';
import bgImg from '../assets/images/WhatsApp Image 2026-07-14 at 03.25.12.jpeg';

export default function RootLayout() {
  return (
    <div className="flex flex-col min-h-screen text-gray-900 selection:bg-primary-100 selection:text-primary-800">
      <ScrollToTop />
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
        <Outlet />
      </main>
      <Footer />
      
      {/* Floating Admin Button - uses React Router Link so it works within SPA */}
      <Link 
        to="/admin/login" 
        className="fixed bottom-6 right-6 z-50 bg-[#8D1B1C] text-[#E6B747] px-5 py-3 rounded-full font-bold shadow-2xl flex items-center gap-2 hover:scale-105 transition-transform border-2 border-[#E6B747] text-sm"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
        Admin Panel
      </Link>
    </div>
  );
}
