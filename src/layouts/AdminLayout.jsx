import React, { useState } from 'react';
import { Link, Outlet, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { 
  Home, 
  Calendar, 
  FileText, 
  Megaphone, 
  BarChart2, 
  Inbox, 
  Sparkles, 
  FileBox, 
  Settings, 
  Link2,
  LogOut, 
  Menu, 
  X,
  Search,
  Bell,
  Plus
} from 'lucide-react';
import { checkAuth, logout } from '../services/db';

const menuItems = [
  { name: 'Dashboard', path: '/admin/dashboard', icon: Home },
  { name: 'Calendar', path: '/admin/calendar', icon: Calendar },
  { name: 'Content', path: '/admin/content', icon: FileText },
  { name: 'Campaigns', path: '/admin/campaigns', icon: Megaphone },
  { name: 'Analytics', path: '/admin/analytics', icon: BarChart2 },
  { name: 'Inbox', path: '/admin/inbox', icon: Inbox, badge: '12' },
  { name: 'AI Assistant', path: '/admin/ai-assistant', icon: Sparkles, badgeText: 'New' },
  { name: 'Reports', path: '/admin/reports', icon: FileBox },
  { name: 'Settings', path: '/admin/settings', icon: Settings },
  { name: 'Integrations', path: '/admin/integrations', icon: Link2 },
];

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isAuthenticated = checkAuth();

  // Redirect if not logged in
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen flex bg-[#FDFBF7]">
      
      {/* 1. Desktop Sidebar - Dark Shiny Black */}
      <aside className="hidden lg:flex flex-col w-64 bg-gradient-to-b from-[#1a1a1a] to-[#0d0d0d] shadow-2xl border-r border-[#2a2a2a] shrink-0 text-white relative overflow-hidden">
        {/* Subtle shine effect */}
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />

        {/* Brand header */}
        <div className="h-20 flex items-center px-6 gap-3 z-10">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center font-bold text-white text-lg shadow-lg">C</div>
          <div>
            <h1 className="font-bold text-xl tracking-wide">CreatorFlow</h1>
          </div>
        </div>

        {/* Sidebar Nav */}
        <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1 z-10 custom-scrollbar">
          {menuItems.map((item) => {
            const Icon = item.icon;
            // Highlight dashboard as requested, or the active path
            const isActive = location.pathname === item.path || (item.name === 'Dashboard' && location.pathname === '/admin');
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`group flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 ${
                  isActive
                    ? 'bg-gradient-to-r from-pink-500/20 to-purple-500/10 text-pink-400 border border-pink-500/30 shadow-[0_0_15px_rgba(236,72,153,0.1)]'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 transition-colors ${isActive ? 'text-pink-400' : 'text-gray-400 group-hover:text-pink-300'}`} />
                  <span className="font-medium">{item.name}</span>
                </div>
                {item.badge && (
                  <span className="bg-pink-500/20 text-pink-400 text-xs font-bold px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
                {item.badgeText && (
                  <span className="bg-blue-500/20 text-blue-400 text-xs font-bold px-2 py-0.5 rounded-full">
                    {item.badgeText}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Upgrade Card z-10 */}
        <div className="p-4 z-10 mt-auto">
          <div className="bg-gradient-to-br from-pink-500 to-purple-600 rounded-2xl p-5 shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10 group-hover:scale-110 transition-transform"></div>
            <div className="flex items-center gap-2 mb-2 relative z-10">
              <span className="text-xl">👑</span>
              <h3 className="font-bold text-white">Upgrade to Pro</h3>
            </div>
            <p className="text-white/80 text-xs mb-4 relative z-10 leading-relaxed">
              Unlock advanced analytics, AI tools & unlimited scheduling.
            </p>
            <button className="w-full bg-white text-purple-700 hover:bg-gray-50 py-2 rounded-xl text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2">
              Upgrade Now
              <Sparkles className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Logout at bottom */}
        <div className="px-4 pb-6 z-10 mt-2">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-400 hover:bg-white/5 hover:text-white transition-colors rounded-xl"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* 2. Mobile navigation */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative flex flex-col w-72 bg-[#111] h-full shadow-2xl">
            <div className="h-16 flex items-center justify-between px-6 border-b border-gray-800">
               <h1 className="font-bold text-xl text-white">CreatorFlow</h1>
              <button onClick={() => setMobileOpen(false)} className="text-gray-400">
                <X className="w-6 h-6" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-2 custom-scrollbar">
              {menuItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 text-gray-300 hover:bg-white/10 rounded-xl"
                >
                  <item.icon className="w-5 h-5" />
                  {item.name}
                </Link>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* 3. Main content frame */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden relative">
        
        {/* Header toolbar */}
        <header className="h-20 bg-[#FDFBF7]/80 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4 flex-1">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-white shadow-sm text-gray-600"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            {/* Search Bar */}
            <div className="hidden md:flex items-center bg-white border border-gray-200 rounded-full px-4 py-2 w-96 shadow-sm focus-within:ring-2 focus-within:ring-pink-100 focus-within:border-pink-300 transition-all">
              <Search className="w-4 h-4 text-gray-400 mr-2" />
              <input 
                type="text" 
                placeholder="Search content, campaigns, analytics..." 
                className="bg-transparent border-none outline-none text-sm w-full text-gray-700 placeholder-gray-400"
              />
              <div className="flex items-center gap-1 bg-gray-100 rounded px-1.5 py-0.5 ml-2 text-xs text-gray-500 font-medium">
                <span className="text-[10px]">⌘</span>K
              </div>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <button className="hidden sm:flex items-center gap-2 bg-pink-500 hover:bg-pink-600 text-white px-5 py-2.5 rounded-full text-sm font-semibold shadow-[0_4px_14px_rgba(236,72,153,0.3)] transition-all transform hover:scale-105">
              <Plus className="w-4 h-4" />
              Create Post
            </button>
            
            <button className="relative p-2 text-gray-500 hover:text-gray-700 transition-colors">
              <Bell className="w-6 h-6" />
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-pink-500 rounded-full border-2 border-[#FDFBF7]"></span>
            </button>

            <div className="w-10 h-10 rounded-full border-2 border-white shadow-sm overflow-hidden cursor-pointer hover:border-pink-200 transition-colors">
              <img src="https://i.pravatar.cc/150?img=47" alt="User" className="w-full h-full object-cover" />
            </div>
          </div>
        </header>

        {/* Dynamic page contents wrapper */}
        <main className="flex-1 p-6 lg:p-8">
          <div className="max-w-[1400px] mx-auto pb-24">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
