import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { signOut } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { 
  LayoutDashboard, 
  Monitor, 
  Image as ImageIcon, 
  Calendar, 
  LogOut, 
  Zap,
  Menu,
  X
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useState } from 'react';

const navItems = [
  { icon: LayoutDashboard, label: 'OVERVIEW', path: '/dashboard' },
  { icon: Monitor, label: 'SCREENS', path: '/screens' },
  { icon: ImageIcon, label: 'CONTENT', path: '/content' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-dark-bg flex flex-col md:flex-row text-white font-sans">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-0 z-50 md:relative md:flex md:w-64 flex-col bg-dark-surface border-r border-white/10 transition-transform transform md:translate-x-0",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-20 p-8 border-b border-white/10 flex items-center justify-between">
          <Link to="/" className="text-xl font-black tracking-tighter flex items-center gap-2 uppercase italic">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <div className="w-4 h-4 border-2 border-black rotate-45"></div>
            </div>
            AbleSign<span className="text-primary">.v2</span>
          </Link>
          <button className="md:hidden" onClick={() => setIsMobileMenuOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-4 mt-8">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center justify-between px-6 py-4 font-black italic tracking-tighter uppercase transition-all border-l-2",
                location.pathname === item.path 
                  ? "border-primary text-primary bg-primary/5" 
                  : "border-transparent text-white/40 hover:text-white"
              )}
            >
              <div className="flex items-center gap-3">
                <item.icon size={18} />
                {item.label}
              </div>
              {location.pathname === item.path && <div className="w-1 h-1 bg-primary rounded-full animate-pulse"></div>}
            </Link>
          ))}
        </nav>

        <div className="p-8 border-t border-white/10">
          <p className="text-[10px] font-bold opacity-20 uppercase tracking-widest mb-4">Network Node</p>
          <div className="flex items-center gap-3 mb-6">
            <img src={user?.photoURL || ''} alt="" className="w-10 h-10 rounded-full border border-white/20" />
            <div className="overflow-hidden">
              <p className="text-xs font-black truncate uppercase italic">{user?.displayName}</p>
              <p className="text-[10px] font-mono opacity-40 truncate">{user?.email}</p>
            </div>
          </div>
          <button 
            onClick={() => signOut(auth)}
            className="w-full flex items-center gap-3 py-2 text-white/40 hover:text-danger transition-colors font-black italic uppercase text-xs tracking-widest"
          >
            <LogOut size={16} />
            DISCONNECT
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
        <header className="md:hidden h-20 px-6 bg-dark-surface border-b border-white/10 flex items-center justify-between">
            <Link to="/" className="text-xl font-black italic uppercase italic">AbleSign<span className="text-primary italic">.v2</span></Link>
            <button onClick={() => setIsMobileMenuOpen(true)}>
                <Menu size={24} />
            </button>
        </header>
        <div className="flex-1 overflow-y-auto bg-dark-bg p-8 md:p-12">
            <div className="max-w-7xl mx-auto">
                {children}
            </div>
        </div>
        
        {/* Artistic Status Bar */}
        <footer className="h-10 bg-black border-t border-white/5 px-8 flex items-center justify-between text-[10px] font-mono opacity-30 uppercase tracking-widest">
            <div className="flex gap-6">
                <span>COORD: 34.0522° N, 118.2437° W</span>
                <span>PKT_SENT: {Math.floor(Math.random() * 999)}</span>
            </div>
            <div className="flex gap-6">
                <span className="text-accent">CONNECTION: SECURE</span>
                <span>v4.2.0-DARK</span>
            </div>
        </footer>
      </main>
    </div>
  );
}
