import React, { useState, useEffect } from 'react';
import { Link, Outlet, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Home, ShoppingBag, FolderHeart, FileImage,
  BookOpen, MessageSquare, HelpCircle, Image, Phone, Award,
  Settings, LogOut, Menu, X, Search, Bell, ExternalLink,
  ChevronRight, Package, Users, Coins, UserCheck
} from 'lucide-react';
import { checkAuth, logout } from '../services/db';
import logoImg from '../assets/images/logo.png';

const menuItems = [
  { name: 'Dashboard',           path: '/admin/dashboard',    icon: LayoutDashboard },
  { name: 'Customers & Loyalty', path: '/admin/customers',    icon: UserCheck },
  { name: 'Enquiries / Leads',   path: '/admin/leads',        icon: Users },
  { name: 'Orders',              path: '/admin/orders',       icon: Package },
  { name: 'Homepage',            path: '/admin/homepage',      icon: Home },
  { name: 'Products',            path: '/admin/products',      icon: ShoppingBag },
  { name: 'Categories',          path: '/admin/categories',    icon: FolderHeart },
  { name: 'Banners',             path: '/admin/banners',       icon: FileImage },
  { name: 'Blogs',               path: '/admin/blogs',         icon: BookOpen },
  { name: 'Testimonials',        path: '/admin/testimonials',  icon: MessageSquare },
  { name: 'FAQs',                path: '/admin/faqs',          icon: HelpCircle },
  { name: 'Media Library',       path: '/admin/media',         icon: Image },
  { name: 'Contact Details',     path: '/admin/contact',       icon: Phone },
  { name: 'Footer Settings',     path: '/admin/footer',        icon: Award },
  { name: 'Settings',            path: '/admin/settings',      icon: Settings },
];

function SidebarLink({ item, isActive }) {
  const Icon = item.icon;
  return (
    <Link
      to={item.path}
      className={`group flex items-center justify-between px-4 py-2.5 rounded-xl transition-all duration-200 ${
        isActive
          ? 'bg-gradient-to-r from-[#E6B747]/20 to-[#E6B747]/5 text-[#E6B747] border border-[#E6B747]/20'
          : 'text-gray-400 hover:bg-white/5 hover:text-white'
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? 'text-[#E6B747]' : 'text-gray-500 group-hover:text-gray-200'}`} />
        <span className="text-[12px] font-semibold tracking-wide">{item.name}</span>
      </div>
      {isActive && <ChevronRight className="w-3 h-3 text-[#E6B747]/60" />}
    </Link>
  );
}

export default function AdminLayout() {
  const [syncTick, setSyncTick] = useState(0);
  useEffect(() => {
    const handleSync = () => setSyncTick(t => t + 1);
    window.addEventListener('pk_data_updated', handleSync);
    return () => window.removeEventListener('pk_data_updated', handleSync);
  }, []);
  
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isAuthenticated = checkAuth();

  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;

  const handleLogout = () => { logout(); navigate('/admin/login'); };

  const currentPageName = menuItems.find(m => m.path === location.pathname)?.name || 'Admin Panel';

  const Sidebar = ({ onClose }) => (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#111111] via-[#141414] to-[#0d0d0d] relative overflow-hidden">
      {/* Shine overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.03] via-transparent to-transparent pointer-events-none" />
      {/* Gold top border */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#E6B747]/40 to-transparent" />

      {/* Brand */}
      <div className="px-5 py-5 border-b border-white/5 shrink-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-[#FAF6F0] flex items-center justify-center border border-[#E6B747]/40 shadow-lg shadow-[#E6B747]/10 p-1 shrink-0">
              <img loading="lazy" decoding="async" src={logoImg} alt="Prabhukul" className="w-full h-full object-contain" />
            </div>
            <div>
              <h1 className="font-serif text-sm font-bold !text-white tracking-widest uppercase leading-none">Prabhukul</h1>
              <span className="text-[9px] tracking-[0.2em] text-[#E6B747] font-semibold uppercase mt-1 block">Admin Panel</span>
            </div>
          </div>
          {onClose && <button onClick={onClose} className="text-gray-500 hover:text-white lg:hidden"><X className="w-5 h-5" /></button>}
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5 z-10 scrollbar-thin">
        <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-gray-600 px-4 pb-2 pt-1">Navigation</p>
        {menuItems.map(item => (
          <SidebarLink
            key={item.name}
            item={item}
            isActive={location.pathname === item.path || (item.path === '/admin/dashboard' && location.pathname === '/admin')}
          />
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-white/5 shrink-0 z-10 space-y-2">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-400 hover:bg-white/5 hover:text-white transition-all group"
        >
          <ExternalLink className="w-4 h-4 shrink-0 text-gray-600 group-hover:text-gray-300" />
          <span className="text-[12px] font-semibold">Visit Website</span>
        </a>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-400 hover:bg-red-900/20 hover:text-red-400 transition-all group"
        >
          <LogOut className="w-4 h-4 shrink-0 text-gray-600 group-hover:text-red-400" />
          <span className="text-[12px] font-semibold">Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-[#FDFBF7]">

      {/* Desktop Sidebar - 100% Fixed and never moves */}
      <aside className="hidden lg:flex flex-col w-60 shrink-0 h-screen shadow-xl shadow-black/20 z-40 select-none">
        <Sidebar />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 h-full shadow-2xl">
            <Sidebar onClose={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main content - this window scrolls smoothly while sidebar stays completely fixed */}
      <div className="flex-1 h-screen overflow-y-auto overflow-x-hidden flex flex-col min-w-0">

        {/* Top Header */}
        <header className="h-16 bg-white/95 backdrop-blur-md sticky top-0 z-30 border-b border-[#F0E8DF] flex items-center justify-between px-5 shrink-0 shadow-sm">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#E8DDD0] text-gray-500 hover:text-[#8D1B1C] hover:bg-[#FAF6F0] transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-400">
              <Package className="w-4 h-4" />
              <span className="text-gray-300">/</span>
              <span className="text-[#2D0B0C] font-bold">{currentPageName}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="hidden md:flex items-center bg-[#FAF6F0] border border-[#E8DDD0] rounded-full px-4 py-2 w-56 focus-within:ring-2 focus-within:ring-[#E6B747]/30 transition-all">
              <Search className="w-3.5 h-3.5 text-gray-400 mr-2 shrink-0" />
              <input
                type="text"
                placeholder="Search..."
                className="bg-transparent border-none outline-none text-xs w-full text-gray-700 placeholder-gray-400"
              />
            </div>

            {/* Notification Bell */}
            <button className="relative p-2 text-gray-400 hover:text-[#8D1B1C] transition-colors rounded-lg hover:bg-[#FAF6F0]">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#8D1B1C] rounded-full border-2 border-white"></span>
            </button>

            {/* Visit Website button (desktop) */}
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 text-[11px] font-bold border border-[#8D1B1C]/30 text-[#8D1B1C] px-3 py-1.5 rounded-lg hover:bg-[#8D1B1C] hover:text-white transition-all"
            >
              <ExternalLink className="w-3 h-3" /> Visit Site
            </a>

            {/* Admin avatar */}
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#8D1B1C] to-[#3E0F12] flex items-center justify-center text-[#E6B747] font-bold text-sm shadow-md">
              A
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-5 lg:p-7">
          <div className="max-w-[1400px] mx-auto">
            <Outlet key={syncTick} />
          </div>
        </main>
      </div>
    </div>
  );
}
