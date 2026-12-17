import { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Menu, X, ShoppingBag, User, Heart, Search, Leaf, Sparkles, Shield, Coins, Gift, LogOut, ChevronRight, Volume2, VolumeX } from 'lucide-react';
import logoImg from '../../assets/images/logo.png';
import { getHomeData, checkAuth, logout, getBlocks } from '../../services/db';
import { getCart } from '../../services/cart';
import { getCurrentCustomer, customerLogout, trackCustomerHeartbeat } from '../../services/customerAuth';
import { getWishlist } from '../../services/wishlistService';
import WishlistModal from '../common/WishlistModal';
import QuickCartDrawer from '../common/QuickCartDrawer';
import DiwaliDhamakaBanner from '../common/DiwaliDhamakaBanner';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);
  const [isScrolled, setIsScrolled] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [customer, setCustomer] = useState(getCurrentCustomer());
  const [searchQuery, setSearchQuery] = useState('');
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const handleToggleAudio = (e) => {
    e?.stopPropagation();
    window.dispatchEvent(new CustomEvent('pk_toggle_audio'));
  };

  useEffect(() => {
    const handleAudioState = (e) => {
      setIsAudioPlaying(Boolean(e.detail?.isPlaying));
    };
    window.addEventListener('pk_audio_state_changed', handleAudioState);
    return () => window.removeEventListener('pk_audio_state_changed', handleAudioState);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
      setIsOpen(false);
    }
  };

  const isAdmin = checkAuth();

  // Setup customer auth listener & heartbeat
  useEffect(() => {
    const handleAuthChange = () => setCustomer(getCurrentCustomer());
    window.addEventListener('pk_customer_auth_changed', handleAuthChange);
    return () => window.removeEventListener('pk_customer_auth_changed', handleAuthChange);
  }, []);

  useEffect(() => {
    if (!customer?.customerId) return;
    const interval = setInterval(() => {
      trackCustomerHeartbeat(1);
    }, 60000);
    return () => clearInterval(interval);
  }, [customer?.customerId]);

  useEffect(() => {
    const handleSync = () => setCartCount(getCart().reduce((acc, item) => acc + item.quantity, 0));
    const handleToggleDrawer = () => setIsOpen(prev => !prev);
    const handleCloseDrawer = () => setIsOpen(false);

    window.addEventListener('pk_toggle_mobile_drawer', handleToggleDrawer);
    window.addEventListener('pk_close_mobile_drawer', handleCloseDrawer);
    return () => {
      window.removeEventListener('pk_toggle_mobile_drawer', handleToggleDrawer);
      window.removeEventListener('pk_close_mobile_drawer', handleCloseDrawer);
    };
  }, []);
  
  // Setup cart & wishlist listeners
  useEffect(() => {
    const updateCartCount = () => {
      const cart = getCart();
      const count = cart.reduce((acc, item) => acc + item.quantity, 0);
      setCartCount(count);
    };
    
    const updateWishlistCount = () => {
      const list = getWishlist();
      setWishlistCount(list.length);
    };

    updateCartCount();
    updateWishlistCount();

    window.addEventListener('cartUpdated', updateCartCount);
    window.addEventListener('pk_wishlist_updated', updateWishlistCount);

    const handleOpenCartDrawer = () => setCartDrawerOpen(true);
    window.addEventListener('pk_open_cart_drawer', handleOpenCartDrawer);

    return () => {
      window.removeEventListener('cartUpdated', updateCartCount);
      window.removeEventListener('pk_wishlist_updated', updateWishlistCount);
      window.removeEventListener('pk_open_cart_drawer', handleOpenCartDrawer);
    };
  }, []);

  const primaryNavigation = [
    { name: 'Home', href: '/home' },
    { name: 'Shop', href: '/shop' },
    { name: 'About Us', href: '/about-us' },
    { name: 'Best Sellers', href: '/best-sellers' },
    { name: 'Blogs', href: '/blog' },
    { name: 'Contact Us', href: '/contact' },
  ];

  const secondaryNavigation = [
    { name: 'Ingredients & Quality', href: '/ingredients-quality' },
    { name: 'Why Choose Us', href: '/why-choose-us' },
    { name: 'Partner Portal', href: '/connect' },
    { name: 'Bulk Enquiry', href: '/bulk-enquiry' },
  ];

  // Eliminate duplicate links in mobile drawer by removing redundant items
  const allNavigation = [
    ...primaryNavigation,
    ...secondaryNavigation.filter(sec => !primaryNavigation.some(prim => prim.href === sec.href))
  ];
  const [annConfig, setAnnConfig] = useState(null);

  useEffect(() => {
    setAnnConfig(getBlocks().announcementBar || { enabled: true, text: 'Authentic Hathras Hing Since 1985' });
  }, []);

  // Close account dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="w-full flex flex-col z-50 bg-white">
      {/* Diwali Dhamaka Bumper Sale Bar */}
      <DiwaliDhamakaBanner />

      {/* 1. Top Mini Bar (Desktop Only - completely hidden on mobile to eliminate congestion) */}
      <div className="hidden lg:block w-full bg-[#3E0F12] text-[#FAF6F0] py-2 text-[10px] tracking-widest font-semibold border-b border-[#D4A64A]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center gap-2">
            {annConfig?.enabled !== false && (
              <div className="flex items-center justify-center space-x-2 text-center">
                <Leaf className="w-3.5 h-3.5 text-[#E6B747] shrink-0" />
                <span className="uppercase text-gray-200 text-[10px]">{annConfig?.text || 'FREE PAN-INDIA DELIVERY ON ORDERS ABOVE ₹499'}</span>
              </div>
            )}
            
            {/* Secondary navigation on desktop */}
            <div className="flex items-center space-x-3 xl:space-x-5">
              {secondaryNavigation.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={({ isActive }) =>
                    `text-[9.5px] xl:text-[10px] tracking-wider xl:tracking-widest uppercase hover:text-[#E6B747] transition-colors whitespace-nowrap ${
                      isActive ? 'text-[#E6B747] border-b border-[#E6B747]' : 'text-gray-300'
                    }`
                  }
                >
                  {item.name}
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Header (Navbar) */}
      <header className="w-full bg-white border-b border-[#D4A64A]/30 sticky top-0 z-40">
        <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-4 lg:px-5 xl:px-6">
          <div className="flex justify-between items-center h-14 sm:h-16 lg:h-16 xl:h-18 gap-1.5 sm:gap-2 lg:gap-2">
            
            {/* Prabhukul Logo Block */}
            <Link to="/home" className="flex items-center space-x-1.5 sm:space-x-2 xl:space-x-2.5 focus:outline-none shrink-0 py-1" id="prabhukul-logo-container">
              <img 
                loading="eager" 
                decoding="async" 
                src={logoImg} 
                alt="Prabhukul Logo" 
                className="h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10 xl:h-11 xl:w-11 object-contain select-none transition-transform hover:scale-105" 
              />
              <div className="flex flex-col text-left justify-center">
                <div className="flex items-baseline">
                  <span className="font-serif text-sm sm:text-base md:text-lg xl:text-xl font-extrabold tracking-wider text-[#8D1B1C] leading-none">
                    PRABHUKUL
                  </span>
                  <span className="text-[#8D1B1C] text-[7px] sm:text-[8px] font-bold leading-none ml-0.5">®</span>
                </div>
                <div className="flex items-center gap-1.5 mt-0.5 sm:mt-1">
                  <span className="font-sans text-[6.5px] sm:text-[7.5px] xl:text-[8.5px] font-extrabold tracking-[0.2em] sm:tracking-[0.22em] text-[#8D1B1C] leading-none whitespace-nowrap">
                    HATHRAS (U.P.) INDIA
                  </span>
                  <span className="hidden sm:inline-block px-1.5 py-0.2 rounded-xs bg-[#8D1B1C]/10 text-[#8D1B1C] font-extrabold text-[7px] tracking-wider uppercase border border-[#8D1B1C]/20 leading-tight">
                    GI • ODOP
                  </span>
                </div>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 2xl:gap-2.5 shrink min-w-0">
              {primaryNavigation.map((item) => {
                const hasMega = item.name === 'Home' || item.name === 'Shop';
                if (!hasMega) {
                  return (
                    <NavLink
                      key={item.name}
                      to={item.href}
                      className={({ isActive }) =>
                        `text-[9.5px] xl:text-[10.5px] tracking-wide uppercase font-semibold transition-colors duration-200 py-1 px-0.5 xl:px-1 border-b-2 hover:text-[#8D1B1C] whitespace-nowrap ${
                          isActive
                            ? 'border-[#8D1B1C] text-[#8D1B1C]'
                            : 'border-transparent text-gray-700 hover:border-[#8D1B1C]/45'
                        }`
                      }
                    >
                      {item.name}
                    </NavLink>
                  );
                }

                return (
                  <div key={item.name} className="relative group/mega py-2">
                    <NavLink
                      to={item.href}
                      className={({ isActive }) =>
                        `text-[9.5px] xl:text-[10.5px] tracking-wide uppercase font-semibold transition-colors duration-200 py-1 px-0.5 xl:px-1 border-b-2 hover:text-[#8D1B1C] whitespace-nowrap inline-flex items-center gap-0.5 ${
                          isActive
                            ? 'border-[#8D1B1C] text-[#8D1B1C]'
                            : 'border-transparent text-gray-700 hover:border-[#8D1B1C]/45'
                        }`
                      }
                    >
                      {item.name}
                    </NavLink>

                    {/* Mega Dropdown Menu */}
                    <div className="invisible opacity-0 group-hover/mega:visible group-hover/mega:opacity-100 transition-all duration-200 absolute left-0 top-full pt-1 z-50 w-[560px]">
                      <div className="bg-white rounded-2xl shadow-2xl border border-[#E8DDD0] p-5 grid grid-cols-3 gap-5 text-left">
                        <div>
                          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#8D1B1C] mb-2.5">
                            Shop By Category
                          </p>
                          <ul className="space-y-1.5 text-xs text-gray-700">
                            <li><Link to="/shop?category=Hing" className="hover:text-[#8D1B1C] font-medium block py-0.5">Pure Hathras Hing</Link></li>
                            <li><Link to="/shop?category=Digestive" className="hover:text-[#8D1B1C] font-medium block py-0.5">Hing Goli &amp; Digestives</Link></li>
                            <li><Link to="/shop?category=Hing%20Dana" className="hover:text-[#8D1B1C] font-medium block py-0.5">Pure Hing Dana</Link></li>
                            <li><Link to="/shop?category=Tea" className="hover:text-[#8D1B1C] font-medium block py-0.5">Royal Tea</Link></li>
                          </ul>
                        </div>

                        <div>
                          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#8D1B1C] mb-2.5">
                            Popular Collections
                          </p>
                          <ul className="space-y-1.5 text-xs text-gray-700">
                            <li><Link to="/best-sellers" className="hover:text-[#8D1B1C] font-medium block py-0.5">Best Sellers</Link></li>
                            <li><Link to="/shop" className="hover:text-[#8D1B1C] font-medium block py-0.5">All Products</Link></li>
                            <li><Link to="/ingredients-quality" className="hover:text-[#8D1B1C] font-medium block py-0.5">Ingredients &amp; Quality</Link></li>
                            <li><Link to="/about-us" className="hover:text-[#8D1B1C] font-medium block py-0.5">Our 1965 Heritage</Link></li>
                          </ul>
                        </div>

                        <div className="bg-[#FAF6F0] rounded-xl p-3 border border-[#E8DDD0] flex flex-col justify-between">
                          <div>
                            <div className="w-full aspect-square rounded-lg overflow-hidden bg-white border border-[#E8DDD0] mb-2.5">
                              <img
                                src="/assets/images/products/combo-family.png"
                                alt="Premium Combo & Gifting Packs"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <span className="inline-block px-2 py-0.5 rounded-full bg-[#8D1B1C] text-white text-[9px] font-bold uppercase mb-1">
                              Value Offer
                            </span>
                            <p className="text-xs font-bold text-[#2D0B0C] leading-snug">
                              Save Flat ₹101/- on Family Combo
                            </p>
                          </div>
                          <Link
                            to="/combos"
                            className="mt-2.5 inline-block text-center py-1.5 px-3 bg-[#2D0B0C] hover:bg-[#8D1B1C] text-white text-[10.5px] font-bold rounded-lg transition-colors"
                          >
                            Explore Combos →
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </nav>

            {/* Search Icon + Action Icons */}
            <div className="hidden lg:flex items-center gap-1.5 xl:gap-2 shrink-0">
              {/* Search Icon Only */}
              <button
                type="button"
                aria-label="Search"
                onClick={handleSearchSubmit}
                className="text-gray-500 hover:text-[#8D1B1C] transition-colors p-1.5 rounded-full hover:bg-[#8D1B1C]/8 cursor-pointer"
                title="Search products"
              >
                <Search className="w-4 h-4 xl:w-[18px] xl:h-[18px]" strokeWidth={1.75} />
              </button>

              {/* Gold Coins Badge / Login Promo Pill */}
              {customer ? (
                <Link
                  to="/customer/profile"
                  className="hidden 2xl:flex items-center gap-1.5 px-2.5 py-1.5 bg-gradient-to-r from-amber-500/10 via-[#E6B747]/20 to-amber-500/10 border border-[#E6B747]/50 rounded-full text-[10.5px] font-bold text-[#8D1B1C] hover:scale-105 transition-all shadow-sm whitespace-nowrap"
                  title="Prabhukul Loyalty Wallet"
                >
                  <Coins className="w-3.5 h-3.5 text-amber-500 fill-[#E6B747]" />
                  <span>{(customer.goldCoins || 0).toLocaleString('en-IN')} Coins</span>
                </Link>
              ) : (
                <Link
                  to="/customer/login"
                  className="hidden 2xl:flex items-center gap-1.5 px-2.5 py-1 bg-[#8D1B1C]/5 hover:bg-[#8D1B1C] text-[#8D1B1C] hover:text-white border border-[#8D1B1C]/20 rounded-full text-[9.5px] font-bold transition-all shadow-sm group whitespace-nowrap"
                >
                  <Gift className="w-3 h-3 text-[#E6B747] group-hover:animate-bounce" />
                  <span>Get 2,000 Coins</span>
                </Link>
              )}

              {/* Account Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  aria-label="Account"
                  onClick={() => setAccountOpen(prev => !prev)}
                  className="text-gray-700 hover:text-[#8D1B1C] transition-colors p-1 flex items-center gap-1.5 group cursor-pointer"
                >
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${customer ? 'bg-[#8D1B1C] text-[#E6B747] font-bold text-xs shadow-sm' : 'bg-gray-100 text-gray-700 group-hover:bg-[#8D1B1C]/10'}`}>
                    {customer ? customer.name?.charAt(0).toUpperCase() || 'C' : <User className="w-3.5 h-3.5 xl:w-4 xl:h-4" strokeWidth={1.75} />}
                  </div>
                  <span className="text-[9.5px] xl:text-[10px] font-semibold uppercase tracking-wider hidden 2xl:inline">
                    {customer ? customer.name?.split(' ')[0] : 'Account'}
                  </span>
                </button>

                {/* Dropdown panel */}
                {accountOpen && (
                  <div className="absolute right-0 top-full mt-2 w-60 bg-white border border-[#E8DDD0] rounded-xl shadow-2xl z-50 overflow-hidden divide-y divide-gray-100 animate-in fade-in zoom-in-95 duration-150">
                    {/* Header with customer info */}
                    {customer ? (
                      <div className="p-4 bg-gradient-to-br from-[#FAF6F0] to-[#F5ECE1] border-b border-[#E8DDD0]">
                        <p className="text-[10px] uppercase tracking-wider font-bold text-gray-500">Namaste,</p>
                        <p className="text-sm font-bold text-[#2D0B0C] truncate">{customer.name}</p>
                        <div className="mt-2.5 flex items-center justify-between p-2 bg-white rounded-lg border border-[#E6B747]/40 shadow-sm">
                          <div className="flex items-center gap-1.5">
                            <Coins className="w-4 h-4 text-amber-500 fill-[#E6B747]" />
                            <span className="text-xs font-black text-[#8D1B1C]">{(customer.goldCoins || 0).toLocaleString('en-IN')}</span>
                          </div>
                          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                            ₹{Math.floor((customer.goldCoins || 0) / 10)} Off Value
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 bg-[#FAF6F0] border-b border-[#E8DDD0]">
                        <p className="text-[10px] uppercase tracking-widest font-bold text-[#8D1B1C]">Prabhukul Family</p>
                        <p className="text-xs text-gray-600 mt-1">Sign up & get instant 2,000 Gold Coins (₹200 discount)</p>
                      </div>
                    )}

                    {/* Customer options */}
                    <div className="py-2 px-1">
                      {customer ? (
                        <>
                          <Link
                            to="/customer/profile"
                            onClick={() => setAccountOpen(false)}
                            className="w-full text-left px-3 py-2 text-[12px] font-semibold text-gray-700 hover:bg-[#FAF6F0] hover:text-[#8D1B1C] rounded-lg flex items-center justify-between transition-colors"
                          >
                            <span className="flex items-center gap-2">
                              <Sparkles className="w-3.5 h-3.5 text-[#E6B747]" /> My Wallet & Spin Win
                            </span>
                            <ChevronRight className="w-3 h-3 text-gray-400" />
                          </Link>
                          <Link
                            to="/customer/profile"
                            onClick={() => setAccountOpen(false)}
                            className="w-full text-left px-3 py-2 text-[12px] font-medium text-gray-700 hover:bg-[#FAF6F0] hover:text-[#8D1B1C] rounded-lg flex items-center gap-2 transition-colors"
                          >
                            <ShoppingBag className="w-3.5 h-3.5 text-gray-400" /> My Purchases
                          </Link>
                          <button
                            onClick={() => { customerLogout(); setAccountOpen(false); }}
                            className="w-full text-left px-3 py-2 text-[12px] font-medium text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2 transition-colors mt-1"
                          >
                            <LogOut className="w-3.5 h-3.5" /> Sign Out
                          </button>
                        </>
                      ) : (
                        <div className="p-1">
                          <Link
                            to="/customer/login"
                            onClick={() => setAccountOpen(false)}
                            className="w-full text-center block py-2.5 px-3 bg-[#8D1B1C] text-white text-[12px] font-bold rounded-lg hover:bg-[#6c1415] transition-colors shadow-sm"
                          >
                            Customer Login / Sign Up
                          </Link>
                        </div>
                      )}
                    </div>

                    {/* Admin shortcut (only if already authenticated as Admin) */}
                    {isAdmin && (
                      <div className="p-2 bg-gray-50/70 border-t border-gray-100">
                        <Link
                          to="/admin/dashboard"
                          onClick={() => setAccountOpen(false)}
                          className="w-full text-left px-3 py-2 text-[11px] font-bold text-[#8D1B1C] hover:bg-white rounded-lg flex items-center gap-2 transition-all border border-transparent hover:border-[#8D1B1C]/20"
                        >
                          <Shield className="w-3.5 h-3.5" /> Admin Dashboard
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </div>
              {/* Ambient Flute Music Toggle (Desktop) */}
              <button
                type="button"
                onClick={handleToggleAudio}
                aria-label="Toggle Background Music"
                title={isAudioPlaying ? "Mute Background Music" : "Play Indian Heritage Flute Music"}
                className={`p-1.5 rounded-full transition-all cursor-pointer flex items-center justify-center border ${
                  isAudioPlaying
                    ? 'bg-gradient-to-r from-[#8D1B1C] to-[#5c1112] text-[#E6B747] border-[#E6B747]/60 shadow-sm animate-pulse'
                    : 'text-gray-500 hover:text-[#8D1B1C] border-gray-200 hover:border-[#8D1B1C]/30 bg-gray-50'
                }`}
              >
                {isAudioPlaying ? (
                  <Volume2 className="w-4 h-4 text-[#FFD700]" />
                ) : (
                  <VolumeX className="w-4 h-4 text-gray-500" />
                )}
              </button>

              <button 
                onClick={() => setWishlistOpen(true)}
                aria-label="Wishlist" 
                className="text-gray-700 hover:text-[#8D1B1C] transition-colors p-1 relative cursor-pointer"
                title="View My Wishlist"
              >
                <Heart className={`w-4.5 h-4.5 ${wishlistCount > 0 ? 'text-[#8D1B1C] fill-[#8D1B1C]/20' : ''}`} strokeWidth={1.75} />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#8D1B1C] text-white font-sans text-[8px] rounded-full w-3.5 h-3.5 flex items-center justify-center font-bold">
                    {wishlistCount}
                  </span>
                )}
              </button>
              <button 
                onClick={() => setCartDrawerOpen(true)} 
                aria-label="Cart" 
                className="text-gray-700 hover:text-[#8D1B1C] transition-colors p-1 relative cursor-pointer"
                title="View Cart"
              >
                <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={1.5} />
                <span className="absolute -top-1.5 -right-1.5 bg-[#8D1B1C] text-white font-sans text-[8px] rounded-full w-3.5 h-3.5 flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              </button>
            </div>

            {/* Mobile / Tablet Header Actions (Clean & Uncluttered: Audio Toggle + Search Icon + Quick Cart) */}
            <div className="flex lg:hidden items-center space-x-1.5">
              {/* Music Toggle (Mobile) */}
              <button
                type="button"
                onClick={handleToggleAudio}
                aria-label="Toggle Background Music"
                title={isAudioPlaying ? "Mute Background Music" : "Play Background Music"}
                className={`min-w-[34px] min-h-[34px] rounded-full flex items-center justify-center transition-all cursor-pointer border ${
                  isAudioPlaying
                    ? 'bg-[#8D1B1C] text-[#FFD700] border-[#E6B747]/60 shadow-xs'
                    : 'text-gray-600 bg-gray-50 border-gray-200'
                }`}
              >
                {isAudioPlaying ? (
                  <Volume2 className="w-4 h-4 text-[#FFD700] animate-pulse" />
                ) : (
                  <VolumeX className="w-4 h-4 text-gray-500" />
                )}
              </button>

              <button
                type="button"
                aria-label="Search"
                onClick={() => navigate('/shop')}
                className="text-gray-700 hover:text-[#8D1B1C] min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
                title="Search products"
              >
                <Search className="w-5 h-5 text-gray-700" />
              </button>

              <button 
                onClick={() => setCartDrawerOpen(true)} 
                aria-label="Cart" 
                className="text-gray-800 hover:text-[#8D1B1C] min-w-[36px] min-h-[36px] flex items-center justify-center relative cursor-pointer"
              >
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 bg-[#8D1B1C] text-white font-sans text-[8px] rounded-full min-w-[15px] h-[15px] px-0.5 flex items-center justify-center font-bold">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        {isOpen && (
          <div className="lg:hidden fixed inset-x-0 bottom-[64px] bg-white border-t-2 border-[#D4A64A] rounded-t-3xl shadow-2xl z-[65] py-4 animate-in slide-in-from-bottom duration-200">
            <div className="w-10 h-1 bg-stone-300 rounded-full mx-auto mb-3" />
            <div className="px-4 pb-4 space-y-1 max-h-[calc(100vh-140px)] overflow-y-auto">
              <form onSubmit={handleSearchSubmit} className="relative mb-4">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for products..."
                  className="bg-gray-50 border border-gray-200 text-xs rounded-full px-4 py-2.5 pr-10 w-full focus:outline-none focus:ring-1 focus:ring-[#8D1B1C]"
                />
                <button type="submit" aria-label="Search" className="absolute right-3.5 top-3 text-gray-400 hover:text-[#8D1B1C]">
                  <Search className="w-4 h-4" />
                </button>
              </form>

              {allNavigation.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.href}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    `block px-4 py-2 rounded-lg text-xs font-semibold tracking-widest uppercase transition-all ${
                      isActive
                        ? 'bg-[#8D1B1C]/5 text-[#8D1B1C]'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-[#8D1B1C]'
                    }`
                  }
                >
                  {item.name}
                </NavLink>
              ))}

              {/* Customer Account / Loyalty banner in mobile */}
              <div className="pt-4 border-t border-gray-100">
                {customer ? (
                  <div className="p-3 bg-gradient-to-r from-[#FAF6F0] to-[#F5ECE1] rounded-xl border border-[#E6B747]/30 mb-2">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="text-[10px] text-gray-500 font-bold uppercase">Logged in as</p>
                        <p className="text-sm font-bold text-[#8D1B1C]">{customer.name}</p>
                      </div>
                      <div className="flex items-center gap-1 bg-white px-2.5 py-1 rounded-full border border-[#E6B747]/40 shadow-xs">
                        <Coins className="w-3.5 h-3.5 text-amber-500 fill-[#E6B747]" />
                        <span className="text-xs font-black text-[#8D1B1C]">{(customer.goldCoins || 0).toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <Link
                        to="/customer/profile"
                        onClick={() => setIsOpen(false)}
                        className="py-1.5 px-2 bg-[#8D1B1C] text-white text-[11px] font-bold rounded-lg text-center"
                      >
                        Wallet & Spin
                      </Link>
                      <button
                        onClick={() => { customerLogout(); setIsOpen(false); }}
                        className="py-1.5 px-2 bg-gray-200 text-gray-700 text-[11px] font-semibold rounded-lg text-center"
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                ) : (
                  <Link
                    to="/customer/login"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-between p-3 bg-gradient-to-r from-[#8D1B1C] to-[#5a1112] text-white rounded-xl mb-2 shadow-sm"
                  >
                    <div>
                      <p className="text-xs font-bold text-[#E6B747]">🎁 Join & Claim 2,000 Coins</p>
                      <p className="text-[10px] text-white/80">Get ₹200 off your first purchase</p>
                    </div>
                    <span className="text-xs bg-[#E6B747] text-[#2D0B0C] font-bold px-2.5 py-1 rounded-full">Sign Up</span>
                  </Link>
                )}
              </div>
              {/* Admin shortcut (only if already authenticated as Admin) */}
              {isAdmin && (
                <div className="pt-2 pb-2">
                  <Link
                    to="/admin/dashboard"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2 w-full px-4 py-3 bg-[#3E0F12] text-[#E6B747] rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-[#2D0B0C] transition-colors"
                  >
                    <Shield className="w-4 h-4" /> Go to Admin Dashboard
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Interactive Customer Wishlist Modal with 2-day reminder */}
      <WishlistModal isOpen={wishlistOpen} onClose={() => setWishlistOpen(false)} />

      {/* Slide-out Quick Cart Drawer (Allows adding more items without forced checkout) */}
      <QuickCartDrawer isOpen={cartDrawerOpen} onClose={() => setCartDrawerOpen(false)} />
    </div>
  );
}
