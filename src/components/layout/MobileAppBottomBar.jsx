import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Home, ShoppingBag, Gift, User, ShieldCheck, Menu } from 'lucide-react';
import { getCart } from '../../services/cart';
import { checkAuth } from '../../services/db';

export default function MobileAppBottomBar() {
  const [cartCount, setCartCount] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const lastScrollY = useRef(0);
  const location = useLocation();

  const bottomLinks = [
    { label: 'Home', to: '/home' },
    { label: 'Shop All', to: '/shop' },
    { label: 'Pure Hing', to: '/shop?category=Hing' },
    { label: 'Digestives', to: '/shop?category=Digestive' },
    { label: 'Hing Dana', to: '/shop?category=Hing%20Dana' },
    { label: 'Royal Tea', to: '/shop?category=Tea' },
    { label: 'Our Story', to: '/about-us' },
    { label: 'Ingredients & Quality', to: '/ingredients-quality' },
    { label: 'Blog & Journal', to: '/blog' },
    { label: 'Bulk / Partner', to: '/bulk-enquiry' },
    { label: 'Contact Us', to: '/contact' },
    { label: 'FAQs', to: '/faq' },
  ];

  // Hide on admin routes because admin has its own dedicated navigation/sidebar
  // Also hide on product detail page so dedicated Buy Now / Add to Bag sticky bar gets full priority!
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isProductDetailRoute = location.pathname.startsWith('/product/');

  // Smart slide-hiding on scroll:
  // - Scrolling down: slides down smoothly out of view (hides)
  // - Scrolling up or near top: slides up into view (reveals)
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY || document.documentElement.scrollTop || 0;
          const diff = currentScrollY - lastScrollY.current;

          // Always show at top of page (< 50px)
          if (currentScrollY < 50) {
            setIsVisible(true);
          } else if (diff > 8) {
            // Scrolling down -> slide down to hide
            setIsVisible(false);
          } else if (diff < -8) {
            // Scrolling up -> slide up to show
            setIsVisible(true);
          }

          lastScrollY.current = currentScrollY;
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Always bring back bar on route changes
  useEffect(() => {
    setIsVisible(true);
  }, [location.pathname]);

  useEffect(() => {
    const updateCount = () => {
      const items = getCart();
      const count = items.reduce((sum, item) => sum + (item.quantity || 1), 0);
      setCartCount(count);
    };

    updateCount();
    window.addEventListener('cartUpdated', updateCount);
    return () => window.removeEventListener('cartUpdated', updateCount);
  }, []);

  useEffect(() => {
    setIsAdmin(checkAuth());
  }, [location.pathname]);

  if (isAdminRoute || isProductDetailRoute) return null;

  const navItems = [
    { label: 'Home', path: '/home', icon: Home },
    { label: 'Shop', path: '/shop', icon: ShoppingBag },
    { label: 'Cart', path: '/checkout', icon: ShoppingBag, badge: cartCount },
    { 
      label: isAdmin ? 'Admin' : 'Account', 
      path: isAdmin ? '/admin/dashboard' : '/customer/profile', 
      icon: isAdmin ? ShieldCheck : User,
      highlight: isAdmin
    },
    { label: 'Menu', isMenuTrigger: true, icon: Menu },
  ];

  return (
    <>
    <nav 
      aria-label="Mobile Bottom Navigation"
      className={`lg:hidden fixed bottom-0 left-0 right-0 bg-[#FAF6F0]/95 backdrop-blur-md border-t border-[#E8DDD0] z-50 px-2 py-1 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] transition-transform duration-300 ease-in-out ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path || 
            (item.path === '/home' && (location.pathname === '/' || location.pathname === '/home'));

          if (item.isMenuTrigger) {
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => setIsMenuOpen((prev) => !prev)}
                className="flex flex-col items-center justify-center min-w-[48px] min-h-[48px] py-1 px-2 rounded-xl transition-all relative text-stone-600 hover:text-[#8D1B1C] font-medium cursor-pointer"
                aria-label="Open Full Menu"
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] mt-0.5 tracking-tight font-serif">
                  {item.label}
                </span>
              </button>
            );
          }

          if (item.label === 'Cart') {
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('pk_open_cart_drawer'))}
                className="flex flex-col items-center justify-center min-w-[48px] min-h-[48px] py-1 px-2 rounded-xl transition-all relative text-stone-600 hover:text-stone-900 font-medium cursor-pointer"
                aria-label="View Cart"
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#8D1B1C] text-white text-[9px] font-bold flex items-center justify-center shadow-sm">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] mt-0.5 tracking-tight font-serif">
                  {item.label}
                </span>
              </button>
            );
          }

          return (
            <NavLink
              key={item.label}
              to={item.path}
              className={`flex flex-col items-center justify-center min-w-[48px] min-h-[48px] py-1 px-2 rounded-xl transition-all relative ${
                isActive
                  ? 'text-[#8D1B1C] font-bold scale-105'
                  : 'text-stone-600 hover:text-stone-900 font-medium'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${item.highlight ? 'text-[#8D1B1C]' : ''}`} />
                {item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#8D1B1C] text-white text-[9px] font-bold flex items-center justify-center shadow-sm">
                    {item.badge}
                  </span>
                )}
                {item.highlight && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white"></span>
                )}
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight font-serif">
                {item.label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>

    {/* Bottom-Up Menu Sheet */}
    {isMenuOpen && (
      <div
        className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-xs flex items-end lg:hidden"
        onClick={() => setIsMenuOpen(false)}
      >
        <div
          className="w-full bg-[#FAF6F0] rounded-t-3xl border-t-2 border-[#D4A64A] p-5 pb-8 shadow-2xl max-h-[75vh] overflow-y-auto animate-in slide-in-from-bottom duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="w-12 h-1.5 bg-[#D4A64A]/50 rounded-full mx-auto mb-4" />
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif text-lg font-bold text-[#2D0B0C]">Explore Prabhukul</h3>
            <button
              type="button"
              onClick={() => setIsMenuOpen(false)}
              className="text-xs font-bold text-[#8D1B1C] px-3 py-1 rounded-full bg-white border border-[#E8DDD0]"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {bottomLinks.map((lnk) => (
              <Link
                key={lnk.to}
                to={lnk.to}
                onClick={() => setIsMenuOpen(false)}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E8DDD0] text-xs font-bold text-[#2D0B0C] hover:border-[#8D1B1C] hover:text-[#8D1B1C] transition-colors"
              >
                {lnk.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    )}
    </>
  );
}
