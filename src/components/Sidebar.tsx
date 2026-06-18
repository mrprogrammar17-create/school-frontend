import { useState } from 'react';
import { 
  Home, 
  CalendarCheck, 
  History, 
  UserSquare, 
  ShieldCheck, 
  LogOut, 
  Menu, 
  X,
  Search,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ViewType } from '../types.ts';
import ThemeToggle from './ThemeToggle.tsx';

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  user: any;
  onLogout: () => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
}

export default function Sidebar({
  currentView,
  onViewChange,
  user,
  onLogout,
  darkMode,
  setDarkMode,
}: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const getMenu = () => {
    const defaultMenu = [
      { id: 'home', label: 'Overview Home', icon: Home },
      { id: 'admission', label: 'Online Admission', icon: UserSquare },
    ];

    if (user) {
      const activeRole = user.role || 'teacher';
      if (activeRole === 'admin') {
        return [
          { id: 'home', label: 'Overview Home', icon: Home },
          { id: 'admin', label: 'Admin Panel', icon: ShieldCheck },
          { id: 'admission', label: 'Student Admissions', icon: UserSquare },
        ];
      } else {
        return [
          { id: 'home', label: 'Overview Home', icon: Home },
          { id: 'dashboard', label: 'Attendance Dashboard', icon: CalendarCheck },
          { id: 'history', label: 'Attendance Records', icon: History },
          { id: 'attendance-search', label: 'Search by Contact', icon: Search },
          { id: 'admission', label: 'Submission Portal', icon: UserSquare },
        ];
      }
    }
    return defaultMenu;
  };

  const menuItems = getMenu();

  const handleNav = (viewId: ViewType) => {
    onViewChange(viewId);
    setIsOpen(false);
  };

  return (
    <>
      {/* Mobile Top Bar */}
      <div 
        id="mobile-top-nav"
        className={`md:hidden flex items-center justify-between px-5 py-4 border-b h-16 sticky top-0 z-50 backdrop-blur-md ${
          darkMode 
            ? 'bg-[#020617]/95 border-slate-800 text-slate-100' 
            : 'bg-white/95 border-slate-100 text-slate-800'
        }`}
      >
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl accent-gradient flex items-center justify-center text-white font-heading font-bold text-base shadow-lg glow-purple">
            E
          </div>
          <div>
            <span className="font-heading font-bold text-base tracking-tight text-white">
              EduTrack <span className="text-indigo-500">Pro</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle darkMode={darkMode} onToggle={() => setDarkMode(!darkMode)} />
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={`p-2 rounded-xl border focus:outline-none focus:ring-2 focus:ring-violet-500/20 ${
              darkMode 
                ? 'bg-zinc-800 border-zinc-700 text-zinc-200' 
                : 'bg-slate-50 border-slate-200 text-slate-600'
            }`}
            id="mobile-menu-toggle-btn"
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Handheld Sidebar Overlay (Drawer) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            id="mobile-sidenav-drawer"
            className={`md:hidden fixed inset-y-0 left-0 w-4/5 max-w-sm z-50 flex flex-col p-6 shadow-2xl border-r backdrop-blur-lg ${
              darkMode 
                ? 'bg-[#020617]/95 border-slate-800 text-slate-200' 
                : 'bg-white/95 border-slate-200/50 text-slate-800'
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-800/60 pb-5 mb-6">
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-xl accent-gradient flex items-center justify-center text-white font-heading font-bold text-base shadow-lg glow-purple">
                  E
                </div>
                <span className="font-heading font-bold text-base tracking-tight text-white">EduTrack <span className="text-indigo-500">Pro</span></span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg border text-gray-500 hover:bg-slate-100 dark:hover:bg-zinc-800"
                id="close-mobile-nav"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id as ViewType)}
                    className={`nav-item-btn flex items-center gap-3 w-full px-4 py-3 rounded-xl font-medium transition-all duration-200 text-left relative ${
                      isActive
                        ? 'text-white shadow-lg bg-gradient-to-r from-violet-600 to-indigo-600 shadow-violet-500/15'
                        : darkMode ? 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                    id={`mobile-nav-${item.id}`}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="border-t pt-5 mt-auto">
              {user ? (
                <div className="space-y-4">
                  <div className={`p-4 rounded-xl border flex items-center gap-3 ${
                    darkMode ? 'bg-zinc-900/60 border-zinc-800' : 'bg-slate-50 border-slate-100'
                  }`}>
                    <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 text-white font-sans font-bold flex items-center justify-center uppercase shrink-0">
                      {user.fullName ? user.fullName[0] : 'U'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm font-semibold truncate ${darkMode ? 'text-zinc-100' : 'text-slate-800'}`}>{user.fullName}</p>
                      <p className="text-xs text-gray-400 truncate capitalize">{user.role || 'Teacher'} Account</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      onLogout();
                      setIsOpen(false);
                    }}
                    className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-rose-500/30 text-rose-500 bg-rose-500/5 hover:bg-rose-500/10 active:scale-95 transition-all text-sm font-medium"
                    id="mobile-logout"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => handleNav('login')}
                  className="w-full py-3 text-center bg-indigo-600 text-white rounded-xl text-sm font-semibold shadow-md shadow-indigo-500/10 hover:bg-indigo-500 transition-all font-sans"
                  id="mobile-signin"
                >
                  Sign In / Register
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Persistent Sidebar */}
      <aside 
        id="desktop-sidenav"
        className={`hidden md:flex flex-col w-64 border-r sticky top-0 h-screen shrink-0 backdrop-blur-lg ${
          darkMode 
            ? 'bg-[#020617] border-slate-800/60 text-slate-300' 
            : 'bg-white border-slate-200/50 text-slate-800'
        }`}
      >
        {/* Brand Banner */}
        <div className="flex items-center gap-3 px-6 h-20 border-b border-[#1e293b]/20 dark:border-slate-800/60">
          <div className="h-10 w-10 rounded-xl accent-gradient flex items-center justify-center text-white font-heading font-bold text-lg glow-purple">
            E
          </div>
          <div>
            <p className="font-heading font-bold text-lg leading-tight text-white">
              EduTrack <span className="text-indigo-500">Pro</span>
            </p>
            <p className="text-[10px] font-medium tracking-wider text-slate-450 uppercase">School Hub</p>
          </div>
        </div>

        {/* Navigation Content */}
        <div className="flex-1 flex flex-col p-5 overflow-y-auto">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-4 mb-3">Main Navigation</p>
          <nav className="space-y-1.5 flex-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id as ViewType)}
                  className={`nav-item-btn flex items-center gap-3 w-full px-4 py-3 rounded-xl font-medium transition-all duration-200 text-left relative ${
                    isActive
                      ? 'text-white font-heading font-semibold'
                      : darkMode ? 'text-slate-400 hover:bg-white/5 hover:text-slate-200' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                  id={`desktop-nav-${item.id}`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="sidebarActiveIndicator"
                      className="absolute inset-0 sidebar-active rounded-xl -z-10"
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}
                  <Icon className={`h-5 w-5 shrink-0 transition-colors ${isActive ? 'text-white' : 'text-slate-500'}`} />
                  <span className="text-sm">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* License Activation State Indicator */}
          {darkMode && (
            <div className="px-1 py-1.5 border-t border-slate-800/40 mb-3 mt-3">
              <div className="glass rounded-xl p-3.5 mt-2 shadow-sm">
                <p className="text-[10px] uppercase tracking-widest text-[#6366f1] font-bold mb-1.5">Pro Status</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-white">License active</span>
                  <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                </div>
              </div>
            </div>
          )}

          {/* Footer controls */}
          <div className="border-t border-slate-800/60 pt-5 mt-auto">
            <div className="flex items-center justify-between mb-4 px-4">
              <span className="text-xs text-slate-400 font-medium font-sans">Dark Mode</span>
              <ThemeToggle darkMode={darkMode} onToggle={() => setDarkMode(!darkMode)} />
            </div>

            {user ? (
              <div className="space-y-4">
                <div className={`p-3.5 rounded-xl border flex items-center gap-3 ${
                  darkMode ? 'bg-white/[0.03] border-slate-800/80' : 'bg-slate-50 border-slate-100'
                }`}>
                  <div className="h-10 w-10 rounded-full accent-gradient text-white font-heading font-extrabold flex items-center justify-center uppercase shrink-0 glow-purple">
                    {user.fullName ? user.fullName[0] : 'U'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm font-semibold truncate ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>{user.fullName}</p>
                    <p className="text-[10px] text-indigo-400 uppercase tracking-widest truncate font-medium">{user.role || 'Teacher'} Profile</p>
                  </div>
                </div>
                <button
                  onClick={onLogout}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-rose-500/30 text-rose-500 hover:text-rose-450 hover:bg-rose-500/5 hover:border-rose-500/50 active:scale-95 transition-all text-xs font-semibold cursor-pointer"
                  id="desktop-logout"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleNav('login')}
                className="w-full py-2.5 text-center accent-gradient glow-purple text-white rounded-xl text-xs font-bold active:scale-95 transition-all font-heading cursor-pointer"
                id="desktop-signin"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
