import React, { useState, useEffect } from 'react';
import { 
  Lock, 
  Mail, 
  User, 
  ArrowRight, 
  KeyRound, 
  Sparkles, 
  Eye, 
  EyeOff, 
  BookOpen, 
  PhoneCall, 
  UserPlus,
  LogIn,
  AlertCircle,
  CheckCircle2,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ViewType } from '../types.ts';

interface AuthScreensProps {
  currentForm: 'login' | 'signup' | 'forgot';
  onFormSwitch: (form: 'login' | 'signup' | 'forgot') => void;
  onLoginSuccess: (user: any) => void;
  onDemoLogin: () => void;
  darkMode: boolean;
}

export default function AuthScreens({
  currentForm,
  onFormSwitch,
  onLoginSuccess,
  onDemoLogin,
  darkMode,
}: AuthScreensProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [subject, setSubject] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [role, setRole] = useState<'teacher' | 'admin'>('teacher');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  // Toast & Validation States
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, boolean>>({});

  const showToast = (message: string | null, type: 'success' | 'error' | 'info' = 'info') => {
    if (!message) {
      setToast(null);
      return;
    }
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
    }, 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setInfoMsg('');
    setToast(null);
    setValidationErrors({});

    // 1. Client-Side Validation check before sending query to server
    const errors: Record<string, boolean> = {};
    if (!email || !email.includes('@')) {
      errors.email = true;
    }
    if (currentForm === 'login') {
      if (!password || password.trim() === '') {
        errors.password = true;
      }
    } else if (currentForm === 'signup') {
      if (!fullName || fullName.trim() === '') {
        errors.fullName = true;
      }
      if (!password || password.length < 6) {
        errors.password = true;
      }
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setLoading(false);
      let errMsg = "Please check highlighted fields.";
      if (errors.email) {
        errMsg = "Please enter a valid email address.";
      } else if (errors.fullName) {
        errMsg = "Full Name is required.";
      } else if (errors.password) {
        errMsg = currentForm === 'signup' 
          ? "Password must be at least 6 characters long." 
          : "Password is required.";
      }
      showToast(errMsg, 'error');
      setErrorMsg(errMsg);
      return;
    }

    try {
      if (currentForm === 'login') {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await response.json();
        
        if (response.ok) {
          showToast("Login successful. Welcome back!", 'success');
          setInfoMsg("Login successful. Welcome back!");
          setTimeout(() => {
            onLoginSuccess(data.user);
          }, 1200);
        } else {
          const errMsg = data.error || 'Authentication failed';
          const newErrors: Record<string, boolean> = {};
          
          if (
            errMsg.toLowerCase().includes('email') || 
            errMsg.toLowerCase().includes('no account') || 
            errMsg.toLowerCase().includes('not found')
          ) {
            newErrors.email = true;
          }
          if (errMsg.toLowerCase().includes('password')) {
            newErrors.password = true;
          }
          
          setValidationErrors(newErrors);
          setErrorMsg(errMsg);
          showToast(errMsg, 'error');
        }
      } else if (currentForm === 'signup') {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, fullName, role, password }),
        });
        const data = await response.json();
        
        if (response.ok) {
          showToast("Account created successfully. Please log in to continue.", 'success');
          setInfoMsg("Account created successfully. Please log in to continue.");
          setTimeout(() => {
            onFormSwitch('login');
          }, 2000);
        } else {
          const errMsg = data.error || 'Registration failed';
          const newErrors: Record<string, boolean> = {};
          
          if (errMsg.toLowerCase().includes('email') || errMsg.toLowerCase().includes('registered')) {
            newErrors.email = true;
          }
          if (errMsg.toLowerCase().includes('password')) {
            newErrors.password = true;
          }
          if (errMsg.toLowerCase().includes('name')) {
            newErrors.fullName = true;
          }
          
          setValidationErrors(newErrors);
          setErrorMsg(errMsg);
          showToast(errMsg, 'error');
        }
      } else {
        const response = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        const data = await response.json();
        if (response.ok) {
          const successMsg = data.message || "Reset link successfully dispatched!";
          setInfoMsg(successMsg);
          showToast(successMsg, 'success');
        } else {
          const errMsg = data.error || 'Request failed';
          setErrorMsg(errMsg);
          showToast(errMsg, 'error');
        }
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Network error connecting to backend service.");
      showToast("Network error connecting to backend service.", 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 flex flex-col justify-center items-center relative overflow-hidden font-sans">
      
      {/* Background Orbs */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-violet-600/10 dark:bg-violet-500/5 rounded-full filter blur-3xl -z-10" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-indigo-600/10 dark:bg-indigo-500/5 rounded-full filter blur-3xl -z-10" />

      {/* Modern Toast Notification Portal */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 max-w-sm w-full"
          >
            <div className={`p-4 rounded-xl border backdrop-blur-xl shadow-xl flex items-start gap-3 ${
              toast.type === 'error'
                ? 'bg-rose-950/80 border-rose-500/35 text-rose-200 shadow-rose-500/5'
                : toast.type === 'success'
                ? 'bg-emerald-950/80 border-emerald-500/35 text-emerald-250 shadow-emerald-500/5'
                : 'bg-indigo-950/80 border-indigo-500/35 text-indigo-205 shadow-indigo-500/5'
            }`}>
              {toast.type === 'error' ? (
                <div className="h-5 w-5 mt-0.5 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-400 shrink-0">
                  <AlertCircle className="h-4 w-4" />
                </div>
              ) : toast.type === 'success' ? (
                <div className="h-5 w-5 mt-0.5 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
              ) : (
                <div className="h-5 w-5 mt-0.5 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                  <Sparkles className="h-4 w-4" />
                </div>
              )}
              <div className="flex-1">
                <p className="text-[10px] uppercase font-bold tracking-widest opacity-60">
                  {toast.type === 'error' ? 'Security Notice' : toast.type === 'success' ? 'Task Completed' : 'Notification'}
                </p>
                <p className="text-xs mt-0.5 font-semibold text-white leading-relaxed">{toast.message}</p>
              </div>
              <button
                onClick={() => setToast(null)}
                className="text-white/40 hover:text-white/80 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, type: 'spring', damping: 25 }}
        className="w-full max-w-md"
      >
        {/* Brand */}
        <div className="flex flex-col items-center mb-8">
          <div className="h-12 w-12 rounded-2xl accent-gradient flex items-center justify-center text-white shadow-lg glow-purple mb-4">
            <Sparkles className="h-6 w-6" />
          </div>
          <h2 className={`text-3xl font-black font-heading tracking-tight ${
            darkMode ? 'text-white' : 'text-slate-900'
          }`}>
            EduTrack Pro
          </h2>
          <p className="text-sm text-slate-400 mt-1.5 font-medium font-sans font-sans">Enterprise School Management & Attendance</p>
        </div>

        {/* Card Body */}
        <div className={`p-8 rounded-3xl border backdrop-blur-xl shadow-xl transition-all duration-300 ${
          darkMode 
            ? 'glass border-slate-800/80 text-white' 
            : 'bg-white/90 border-slate-200/50 text-slate-800'
        }`}>
          {errorMsg && (
            <div className="mb-5 p-4 rounded-xl border border-rose-500/30 bg-rose-500/5 text-rose-500 text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="mb-5 p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 text-emerald-500 text-xs font-semibold animate-pulse flex items-start gap-2">
              <CheckCircle2 className="h-4.5 w-4.5 shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}

          {currentForm === 'login' && (
            <>
              <div className="mb-6">
                <h3 className="text-xl font-bold font-heading">Welcome back</h3>
                <p className="text-xs text-slate-400 mt-1 font-sans">Access your academic control room</p>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-sans">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      placeholder="teacher@edutrack.edu"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`w-full pl-10.5 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:ring-2 active:scale-[0.98] transition-all ${
                        validationErrors.email
                          ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-500/5 focus:border-rose-600 focus:ring-rose-600/30 !text-rose-500 dark:!text-rose-200'
                          : darkMode 
                            ? 'bg-[#020617] border-slate-800 text-white placeholder-slate-600 focus:border-indigo-500 focus:ring-violet-500/20' 
                            : 'bg-slate-55/40 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-violet-500/20'
                      }`}
                      id="login-email-input"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest font-sans">Password</label>
                    <button
                      type="button"
                      onClick={() => onFormSwitch('forgot')}
                      className="text-xs text-indigo-400 hover:text-indigo-300 font-bold font-sans cursor-pointer"
                      id="forgot-pwd-trigger"
                    >
                      Forgot?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`w-full pl-10.5 pr-10 py-3 rounded-xl text-sm border focus:outline-none focus:ring-2 active:scale-[0.98] transition-all ${
                        validationErrors.password
                          ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-500/5 focus:border-rose-600 focus:ring-rose-600/30 !text-rose-500 dark:!text-rose-200 font-mono'
                          : darkMode 
                            ? 'bg-[#020617] border-slate-800 text-white placeholder-slate-600 focus:border-indigo-500 focus:ring-violet-500/20 font-mono' 
                            : 'bg-slate-55/40 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-violet-500/20'
                      }`}
                      id="login-password-input"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3.5 text-slate-500 hover:text-slate-350 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 rounded-xl accent-gradient glow-purple text-white font-heading font-bold flex items-center justify-center gap-2 active:scale-95 transition-all text-sm mt-2 disabled:opacity-50 cursor-pointer"
                  id="login-submit-btn"
                >
                  <span>{loading ? 'Entering Portal...' : 'Sign In'}</span>
                  <LogIn className="h-4 w-4" />
                </button>
              </form>
            </>
          )}

          {currentForm === 'signup' && (
            <>
              <div className="mb-6">
                <h3 className="text-xl font-bold font-heading">Create Professional Account</h3>
                <p className="text-xs text-slate-400 mt-1 font-sans">Register as a Teacher or School Administrator</p>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3 p-1 rounded-xl bg-slate-100 dark:bg-[#020617] mb-3 border dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setRole('teacher')}
                    className={`py-2 text-xs font-bold rounded-lg transition-all font-heading cursor-pointer ${
                      role === 'teacher'
                        ? 'bg-white dark:bg-slate-800/80 text-indigo-600 dark:text-indigo-400 shadow-sm border border-indigo-500/10'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Teacher Account
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('admin')}
                    className={`py-2 text-xs font-bold rounded-lg transition-all font-heading cursor-pointer ${
                      role === 'admin'
                        ? 'bg-white dark:bg-slate-800/80 text-indigo-600 dark:text-indigo-400 shadow-sm border border-indigo-500/10'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    School Admin
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-sans">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      placeholder="Dr. Sarah Jenkins"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className={`w-full pl-10.5 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:ring-2 active:scale-[0.98] transition-all ${
                        validationErrors.fullName
                          ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-500/5 focus:border-rose-600 focus:ring-rose-600/30 !text-rose-500 dark:!text-rose-200'
                          : darkMode 
                            ? 'bg-[#020617] border-slate-800 text-white placeholder-slate-600 focus:border-indigo-500 focus:ring-violet-500/20' 
                            : 'bg-slate-55/40 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-violet-500/20'
                      }`}
                      id="signup-name-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-sans">Work Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                    <input
                      type="email"
                      required
                      placeholder="sarah.j@edutrack.edu"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`w-full pl-10.5 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:ring-2 active:scale-[0.98] transition-all ${
                        validationErrors.email
                          ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-500/5 focus:border-rose-600 focus:ring-rose-600/30 !text-rose-500 dark:!text-rose-200'
                          : darkMode 
                            ? 'bg-[#020617] border-slate-800 text-white placeholder-slate-600 focus:border-indigo-500 focus:ring-violet-500/20' 
                            : 'bg-slate-55/40 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-violet-500/20'
                      }`}
                      id="signup-email-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-sans">Account Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`w-full pl-10.5 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:ring-2 active:scale-[0.98] transition-all ${
                        validationErrors.password
                          ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-500/5 focus:border-rose-600 focus:ring-rose-600/30 !text-rose-500 dark:!text-rose-200'
                          : darkMode 
                            ? 'bg-[#020617] border-slate-800 text-white placeholder-slate-600 focus:border-indigo-500 focus:ring-violet-500/20' 
                            : 'bg-slate-55/40 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-violet-500/20'
                      }`}
                      id="signup-password-input"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 rounded-xl accent-gradient glow-purple text-white font-heading font-bold flex items-center justify-center gap-2 active:scale-95 transition-all text-sm mt-2 disabled:opacity-50 cursor-pointer"
                  id="signup-submit-btn"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>{loading ? 'Creating Account...' : 'Complete Registration'}</span>
                </button>
              </form>
            </>
          )}

          {currentForm === 'forgot' && (
            <>
              <div className="mb-6">
                <h3 className="text-xl font-bold font-heading flex items-center gap-2">
                  <KeyRound className="h-5 w-5 text-indigo-400" />
                  Forgot Password
                </h3>
                <p className="text-xs text-slate-400 mt-1 font-sans">Provide your registered email to dispatch a reset ticket</p>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-sans">Registered Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                    <input
                      type="email"
                      required
                      placeholder="teacher@edutrack.edu"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`w-full pl-10.5 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:ring-2 active:scale-[0.98] transition-all ${
                        validationErrors.email
                          ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-500/5 focus:border-rose-600 focus:ring-rose-600/30 !text-rose-500 dark:!text-rose-200'
                          : darkMode 
                            ? 'bg-[#020617] border-slate-800 text-white placeholder-zinc-600 focus:border-indigo-500 focus:ring-violet-500/20' 
                            : 'bg-slate-55/40 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-violet-500/20'
                      }`}
                      id="forgot-email-input"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 rounded-xl accent-gradient glow-purple text-white font-heading font-bold flex items-center justify-center gap-2 active:scale-95 transition-all text-sm mt-2 disabled:opacity-50 cursor-pointer"
                  id="forgot-submit-btn"
                >
                  <span>{loading ? 'Processing...' : 'Send Recovery Token'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </>
          )}

          {/* Social login divider */}
          <div className="my-6 flex items-center justify-between">
            <span className="h-px bg-slate-200 dark:bg-slate-800/60 flex-1" />
            <span className="text-[10px] uppercase font-bold text-slate-400 px-3 tracking-widest font-sans">or fast-track access</span>
            <span className="h-px bg-slate-200 dark:bg-slate-800/60 flex-1" />
          </div>

          <div className="grid grid-cols-1">
            <button
              onClick={onDemoLogin}
              className="py-3 px-4 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/35 rounded-xl flex items-center justify-center gap-2 text-xs font-bold active:scale-95 transition-all shadow-md shadow-indigo-500/5 cursor-pointer font-heading w-full"
              id="demo-signin-btn"
            >
              <span>Explore Sandbox with Demo Account</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Form Switchers */}
          <div className="mt-6 text-center">
            {currentForm === 'login' ? (
              <p className="text-xs text-slate-400 font-sans">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => onFormSwitch('signup')}
                  className="text-indigo-400 hover:text-indigo-300 font-bold font-sans cursor-pointer"
                  id="switch-to-signup"
                >
                  Create one now
                </button>
              </p>
            ) : (
              <p className="text-xs text-slate-400 font-sans">
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => onFormSwitch('login')}
                  className="text-indigo-400 hover:text-indigo-300 font-bold font-sans cursor-pointer"
                  id="switch-to-login"
                >
                  Go to Sign In
                </button>
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
