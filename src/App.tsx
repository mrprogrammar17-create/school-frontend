import { useState, useEffect } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from './lib/firebase.ts';
import { ViewType } from './types.ts';
import Sidebar from './components/Sidebar.tsx';
import HomeView from './components/HomeView.tsx';
import AuthScreens from './components/AuthScreens.tsx';
import TeacherDashboardView from './components/TeacherDashboardView.tsx';
import AttendanceHistoryView from './components/AttendanceHistoryView.tsx';
import AttendanceSearchView from './components/AttendanceSearchView.tsx';
import AdmissionFormView from './components/AdmissionFormView.tsx';
import AdminDashboardView from './components/AdminDashboardView.tsx';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function App() {
  // Navigation states
  const [view, setView] = useState<ViewType>('home');
  
  // Theme state (default to dark mode as premium workspace, but toggle-able!)
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('edu_track_theme');
    return saved ? saved === 'dark' : true;
  });

  // User Auth states
  const [user, setUser] = useState<any>(() => {
    const saved = localStorage.getItem('edu_track_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Apply dark mode styling class to document
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('edu_track_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('edu_track_theme', 'light');
    }
  }, [darkMode]);

  // Sync user state changes with localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('edu_track_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('edu_track_user');
    }
  }, [user]);

  // Immediate Sandbox Demo login pipeline
  const handleDemoLogin = async () => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isDemo: true }),
      });
      const data = await response.json();
      if (response.ok) {
        setUser(data.user);
        setView('dashboard');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (err) {
      console.error(err);
    } finally {
      setUser(null);
      setView('home');
    }
  };

  const renderActiveScreen = () => {
    switch (view) {
      case 'home':
        return <HomeView darkMode={darkMode} onAction={(act) => setView(act as any)} user={user} />;
      
      case 'login':
      case 'signup':
      case 'forgot':
        return (
          <AuthScreens
            currentForm={view === 'forgot' ? 'forgot' : view === 'signup' ? 'signup' : 'login'}
            onFormSwitch={(form) => setView(form)}
            onLoginSuccess={(loggedUser) => {
              setUser(loggedUser);
              setView('dashboard');
            }}
            onDemoLogin={handleDemoLogin}
            darkMode={darkMode}
          />
        );
      
      case 'dashboard':
        return <TeacherDashboardView user={user} darkMode={darkMode} onNavigate={(screen) => setView(screen as any)} onLogout={handleLogout} />;
      
      case 'history':
        return <AttendanceHistoryView user={user} darkMode={darkMode} />;
      
      case 'attendance-search':
        return <AttendanceSearchView user={user} darkMode={darkMode} />;
      
      case 'admission':
        return <AdmissionFormView darkMode={darkMode} />;
      
      case 'admin':
        return <AdminDashboardView user={user} darkMode={darkMode} />;
      
      default:
        return <HomeView darkMode={darkMode} onAction={(act) => setView(act as any)} user={user} />;
    }
  };

  return (
    <div className={`min-h-screen flex flex-col md:flex-row transition-colors duration-300 ${
      darkMode ? 'bg-[#030712] text-slate-100 font-sans' : 'bg-[#f8fafc] text-slate-800'
    }`} id="main-app-container">
      
      {/* Sidebar navigation */}
      <Sidebar
        currentView={view}
        onViewChange={(newView) => setView(newView)}
        user={user}
        onLogout={handleLogout}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      {/* Main Workspace Frame */}
      <main className="flex-1 p-5 md:p-8 lg:p-10 overflow-y-auto h-screen max-w-full">
        {!user && view !== 'login' && view !== 'signup' && view !== 'forgot' && (
          <div className="bg-gradient-to-r from-amber-500/10 to-indigo-500/10 border border-indigo-500/20 px-4.5 py-3 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-350 backdrop-blur-md mb-6 shadow-sm">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4.5 w-4.5 text-indigo-400 animate-pulse shrink-0" />
              <p className="text-xs text-slate-300 font-medium leading-relaxed">
                You are currently exploring as a <strong className="text-white font-black">Guest</strong>. Create an account or click <strong className="text-indigo-400 font-bold">Demo Login</strong> to automatically set up realistic faculty attendance records and try out all features!
              </p>
            </div>
            <button
              onClick={handleDemoLogin}
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-505 text-white text-xs font-bold rounded-lg transition-all active:scale-95 whitespace-nowrap cursor-pointer shadow-md shadow-indigo-600/15 flex items-center gap-1 hover:scale-[1.02] shrink-0"
              id="banner-demo-login-btn"
            >
              <span>Demo Login</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
        {renderActiveScreen()}
      </main>

    </div>
  );
}
