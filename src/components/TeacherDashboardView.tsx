import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, 
  XCircle, 
  Calendar, 
  Clock, 
  User, 
  MapPin, 
  Lock, 
  Phone, 
  BookOpen, 
  TrendingUp, 
  History, 
  Edit,
  Save,
  Plus,
  Compass,
  FileCheck,
  Award,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  BarChart, 
  Bar,
  Legend
} from 'recharts';
import { TeacherProfile, AttendanceRecord, AttendanceStats, MonthlyReportItem } from '../types.ts';

interface TeacherDashboardViewProps {
  user: any;
  darkMode: boolean;
  onNavigate: (view: string) => void;
  onLogout?: () => void;
}

const getTodayIso = () => new Date().toISOString().slice(0, 10);
const getNowTime = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
};

export default function TeacherDashboardView({ user, darkMode, onNavigate, onLogout }: TeacherDashboardViewProps) {
  // States
  const [profile, setProfile] = useState<TeacherProfile | null>(null);
  const [history, setHistory] = useState<AttendanceRecord[]>([]);
  const [stats, setStats] = useState<AttendanceStats>({ present: 10, absent: 2, percentage: 83, totalDays: 12 });
  const [monthlyReports, setMonthlyReports] = useState<MonthlyReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Form states for profile edit
  const [formName, setFormName] = useState('');
  const [formContact, setFormContact] = useState('');
  const [formSubject, setFormSubject] = useState('');

  // Form states for attendance mark
  const [attName, setAttName] = useState('');
  const [attID, setAttID] = useState('');
  const [attContact, setAttContact] = useState('');
  const [attSubject, setAttSubject] = useState('');
  const [attDate, setAttDate] = useState(getTodayIso());
  const [attTime, setAttTime] = useState(getNowTime());
  const [attSuccess, setAttSuccess] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  // Update date/time every second while modal is open
  useEffect(() => {
    if (!marking) return;
    
    const interval = setInterval(() => {
      setAttDate(getTodayIso());
      setAttTime(getNowTime());
    }, 1000);
    
    return () => clearInterval(interval);
  }, [marking]);

  const getHeaders = (): HeadersInit => {
    const headers: HeadersInit = { 'Content-Type': 'application/json' };
    if (user?.uid === 'demo_user_id') {
      headers['x-demo-mode'] = 'true';
    } else if (user?.token) {
      headers['Authorization'] = `Bearer ${user.token}`;
    } else {
      headers['Authorization'] = 'Bearer demo_token';
    }
    return headers;
  };

  const fetchDashboardData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const headers = getHeaders();

      // 1. Get Profile
      const profRes = await fetch('/api/teachers/profile', { headers });
      const profData = await profRes.json();
      if (profRes.ok) {
        setProfile(profData);
        setFormName(profData.fullName);
        setFormContact(profData.contactNumber);
        setFormSubject(profData.subject);

        // Populate attendance pre-fill
        setAttName(profData.fullName);
        setAttID(profData.teacherId);
        setAttContact(profData.contactNumber);
        setAttSubject(profData.subject);
      }

      // 2. Get Stats & History
      const statsRes = await fetch('/api/attendance/stats', { headers });
      const statsData = await statsRes.json();
      if (statsRes.ok) {
        setStats(statsData);
      }

      const histRes = await fetch('/api/attendance/history', { headers });
      const histData = await histRes.json();
      if (histRes.ok) {
        setHistory(histData.slice(0, 5)); // show recent 5 in index view
      }

      // 3. Get monthly summaries
      const monthRes = await fetch('/api/attendance/monthly-report', { headers });
      const monthData = await monthRes.json();
      if (monthRes.ok) {
        setMonthlyReports(monthData);
      }
    } catch (err) {
      console.error("Error retrieving dashboard logs:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const headers = getHeaders();
      
      const response = await fetch('/api/teachers/profile', {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          fullName: formName,
          contactNumber: formContact,
          subject: formSubject,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setProfile(prev => prev ? { ...prev, fullName: formName, contactNumber: formContact, subject: formSubject } : null);
        setEditingProfile(false);
        // Refresh dashboard statistics
        fetchDashboardData();
      } else {
        alert(data.error || "Failed to update profile.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      const headers = getHeaders();

      const response = await fetch('/api/teachers/profile', {
        method: 'DELETE',
        headers,
      });

      const data = await response.json();
      if (response.ok) {
        if (onLogout) {
          onLogout();
        }
      } else {
        alert(data.error || "Failed to delete account.");
      }
    } catch (err) {
      console.error(err);
      alert("Network error deleting account.");
    }
  };

  const handleMarkAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const headers = getHeaders();

      const response = await fetch('/api/attendance/mark', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          teacherId: attID,
          fullName: attName,
          contactNumber: attContact,
          subject: attSubject,
          date: attDate,
          time: attTime,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setAttSuccess(true);

        if (data.attendance?.status === 'Present') {
          setStats(prev => {
            const present = prev.present + 1;
            const totalDays = prev.totalDays + 1;
            const percentage = totalDays > 0 ? Math.round((present / totalDays) * 100) : 100;
            return { ...prev, present, totalDays, percentage };
          });

          setHistory(prev => [data.attendance, ...prev].slice(0, 5));
        }

        await fetchDashboardData();
        setTimeout(() => {
          setAttSuccess(false);
          setMarking(false);
        }, 1500);
      } else {
        alert(data.error || "Failed registration.");
      }
    } catch (err) {
      console.error(err);
      alert('Unable to mark attendance. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-600"></div>
        <p className={`text-xs mt-3 ${darkMode ? 'text-gray-400' : 'text-slate-500'}`}>Synchronizing school files...</p>
      </div>
    );
  }

  // Preformat data for Area chart
  const chartData = monthlyReports.map(r => ({
    name: r.month.split(' ')[0], // just Month name
    Present: r.present,
    Absent: r.absent,
    'Rate (%)': r.percentage
  })).reverse(); // oldest first Chronological

  return (
    <div className={`space-y-6 max-w-full overflow-hidden ${darkMode ? 'text-zinc-100' : 'text-slate-800'}`}>
      
      {/* Header Profile Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black font-heading tracking-tight text-white">Teacher Dashboard</h1>
          <p className="text-xs mt-1 text-slate-400 font-sans">
            EduTrack Pro • Classroom Analytics Control
          </p>
        </div>

        <button
          onClick={() => {
            setAttDate(getTodayIso());
            setAttTime(getNowTime());
            setMarking(true);
          }}
          className="flex items-center gap-2 px-5 py-3 rounded-xl accent-gradient glow-purple text-white font-heading font-bold shadow-lg active:scale-95 transition-all text-sm self-start cursor-pointer hover:scale-[1.02]"
          id="trigger-attendance-modal"
        >
          <Compass className="h-4.5 w-4.5 animate-spin-slow text-pink-300" />
          <span>Mark School Attendance</span>
        </button>
      </div>

      {/* Bento-Grid layout for Profile Summary and statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Profile Details Card */}
        <div className={`col-span-1 p-6 rounded-3xl border transition-all duration-300 ${
          darkMode ? 'glass hover:border-slate-800/80' : 'bg-white border-slate-200/50 shadow-sm'
        } relative overflow-hidden`}>
          <div className="absolute top-0 right-0 h-16 w-16 bg-[#6366f1]/5 rounded-bl-full pointer-events-none" />
          
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xs font-bold tracking-wider text-slate-400 uppercase font-sans">My Profile</h2>
            <button
              onClick={() => setEditingProfile(!editingProfile)}
              className="p-1 rounded-lg text-slate-400 hover:text-indigo-400 cursor-pointer"
              id="edit-profile-btn"
            >
              <Edit className="h-4.5 w-4.5" />
            </button>
          </div>

          <AnimatePresence mode="wait">
            {showDeleteConfirm ? (
              <motion.div
                key="delete-confirm-step"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                <div className="p-4 rounded-2xl border border-rose-500/20 bg-rose-500/5 text-xs text-rose-455 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <Trash2 className="h-5 w-5 text-rose-500 shrink-0" />
                    <span className="font-heading font-black text-sm text-white">Permanently Delete Account?</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-400 font-sans">
                    This action is <strong className="text-rose-400">final and irreversible</strong>. It will immediately purge your teacher profile, user credentials, and all recorded attendance history from the cloud system.
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleDeleteAccount}
                    className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold font-heading active:scale-95 transition-all cursor-pointer shadow-lg shadow-rose-600/10"
                    id="confirm-delete-account-btn"
                  >
                    Yes, Delete Permanently
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(false)}
                    className={`w-full py-2 rounded-xl border text-xs font-semibold active:scale-95 transition-all cursor-pointer ${
                      darkMode ? 'bg-slate-800/50 hover:bg-slate-800 border-slate-705 text-white' : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-705 text-slate-700'
                    }`}
                    id="cancel-delete-account-btn"
                  >
                    Cancel, Keep Account
                  </button>
                </div>
              </motion.div>
            ) : !editingProfile ? (
              <motion.div
                key="profile-details-step"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                <div className="flex items-center gap-4.5 pb-4 border-b border-[#1e293b]/25 dark:border-slate-800/60">
                  <div className="h-14 w-14 rounded-2xl accent-gradient flex items-center justify-center text-white text-xl font-heading font-extrabold shadow-md glow-purple">
                    {profile?.fullName ? profile.fullName[0] : 'T'}
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-base text-white">{profile?.fullName}</h3>
                    <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-[10px] font-bold tracking-wider uppercase font-sans">
                      ID: {profile?.teacherId}
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center gap-3 text-xs">
                    <BookOpen className="h-4.5 w-4.5 text-slate-500" />
                    <div>
                      <span className="text-slate-500 leading-none block font-sans">Primary Subject</span>
                      <p className="font-semibold text-slate-200 font-sans mt-0.5">{profile?.subject}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 text-xs">
                    <Phone className="h-4.5 w-4.5 text-slate-500" />
                    <div>
                      <span className="text-slate-500 leading-none block font-sans">Contact Number</span>
                      <p className="font-semibold text-slate-200 font-sans mt-0.5">{profile?.contactNumber}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-xs">
                    <Award className="h-4.5 w-4.5 text-slate-500" />
                    <div>
                      <span className="text-slate-500 leading-none block font-sans">Linked Account Scope</span>
                      <p className="font-semibold text-emerald-400 font-sans mt-0.5 capitalize">{profile?.email || 'Guest sandbox user'}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="profile-edit-step"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleUpdateProfile}
                className="space-y-3"
              >
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 font-sans">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl text-xs border focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all ${
                      darkMode ? 'bg-[#020617] border-slate-800 text-white' : 'bg-slate-55 border-slate-200'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 font-sans">Subject</label>
                  <input
                    type="text"
                    required
                    value={formSubject}
                    onChange={(e) => setFormSubject(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl text-xs border focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all ${
                      darkMode ? 'bg-[#020617] border-slate-800 text-white' : 'bg-slate-55 border-slate-200'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 font-sans">Contact Number</label>
                  <input
                    type="text"
                    required
                    value={formContact}
                    onChange={(e) => setFormContact(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl text-xs border focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all ${
                      darkMode ? 'bg-[#020617] border-slate-800 text-white' : 'bg-slate-55 border-slate-200'
                    }`}
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 py-2 rounded-xl accent-gradient glow-purple text-white text-xs font-bold flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Save</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProfile(false)}
                    className={`flex-1 py-2 rounded-xl border text-xs font-semibold active:scale-95 transition-all cursor-pointer ${
                      darkMode ? 'bg-slate-800/50 hover:bg-slate-800 border-slate-705 text-white' : 'bg-slate-55 border-slate-200 text-slate-700'
                    }`}
                  >
                    Cancel
                  </button>
                </div>

                <div className="border-t border-[#1e293b]/25 dark:border-slate-800/60 pt-3 mt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeleteConfirm(true);
                    }}
                    className="w-full py-2 rounded-xl border border-rose-500/30 text-rose-500 bg-rose-500/5 hover:bg-rose-500/10 active:scale-95 transition-all text-xs font-bold font-sans cursor-pointer flex items-center justify-center gap-1.5"
                    id="trigger-delete-account-btn"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete My Account</span>
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>        {/* 3 Status Widgets */}
        <div className="col-span-1 lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-6">
          
          {/* Card Present */}
          <div className={`p-6 rounded-3xl border flex flex-col justify-between transition-all duration-300 ${
            darkMode ? 'glass hover:border-slate-700/80 shadow-md' : 'bg-white border-slate-200/50 shadow-sm'
          } relative overflow-hidden`}>
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-450 flex items-center justify-center mb-4 shadow-sm shadow-emerald-500/10">
              <CheckCircle className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none font-sans">Total Present Days</p>
              <h3 className="text-3xl font-black mt-1.5 leading-none font-heading text-white">{stats?.present}</h3>
              <p className="text-[10px] text-slate-500 mt-2 font-sans">Active checked registers</p>
            </div>
          </div>

          {/* Card Absent */}
          <div className={`p-6 rounded-3xl border flex flex-col justify-between transition-all duration-300 ${
            darkMode ? 'glass hover:border-slate-700/80 shadow-md' : 'bg-white border-slate-200/50 shadow-sm'
          } relative overflow-hidden`}>
            <div className="h-10 w-10 rounded-xl bg-rose-500/10 text-rose-455 flex items-center justify-center mb-4 shadow-sm shadow-rose-500/10">
              <XCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none font-sans">Total Absent Days</p>
              <h3 className="text-3xl font-black mt-1.5 leading-none font-heading text-white">{stats?.absent}</h3>
              <p className="text-[10px] text-rose-400/80 mt-2 font-medium font-sans">Includes unverified days</p>
            </div>
          </div>

          {/* Card Percentage */}
          <div className={`p-6 rounded-3xl border flex flex-col justify-between transition-all duration-300 ${
            darkMode ? 'glass hover:border-slate-700/80 shadow-md' : 'bg-white border-slate-200/50 shadow-sm'
          } relative overflow-hidden`}>
            <div className="h-10 w-10 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center mb-4 shadow-sm shadow-violet-500/10">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none font-sans">Attendance Ratio</p>
              <h3 className={`text-3xl font-black mt-1.5 leading-none font-heading ${
                stats?.percentage >= 90 ? 'text-emerald-400' : 'text-amber-400'
              }`}>{stats?.percentage}%</h3>
              <p className="text-[10px] text-slate-400 mt-2 font-sans">Target rate: &gt;90%</p>
            </div>
          </div>

        </div>
      </div>

      {/* Third Section: Chart & Recent Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Graph Card */}
        <div className={`lg:col-span-2 p-6 rounded-3xl border transition-all duration-300 ${
          darkMode ? 'glass hover:border-slate-700/80 shadow-md' : 'bg-white border-slate-200/50 shadow-sm'
        } flex flex-col`}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xs font-bold tracking-wider text-slate-400 uppercase font-sans">Monthly Trend Analysis</h2>
            <span className="text-[10px] font-bold text-indigo-400 font-sans">Classroom Rate</span>
          </div>

          <div className="flex-1 w-full h-[220px]">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradientPresent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: darkMode ? '#020617' : '#ffffff',
                      borderColor: darkMode ? '#334155' : '#e2e8f0',
                      borderRadius: '12px' 
                    }} 
                  />
                  <Area type="monotone" dataKey="Rate (%)" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#gradientPresent)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center">
                <span className="text-xs text-slate-400 font-sans">No chart details generated.</span>
              </div>
            )}
          </div>
        </div>

        {/* Recent logs */}
        <div className={`p-6 rounded-3xl border transition-all duration-300 ${
          darkMode ? 'glass hover:border-slate-700/80 shadow-md' : 'bg-white border-slate-200/50 shadow-sm'
        } flex flex-col`}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xs font-bold tracking-wider text-slate-400 uppercase font-sans">Recent Activity</h2>
            <button
              onClick={() => onNavigate('history')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-bold focus:outline-none flex items-center gap-1 cursor-pointer"
            >
              <History className="h-3.5 w-3.5" />
              <span>Full Log</span>
            </button>
          </div>

          <div className="flex-1 space-y-3">
            {history.length > 0 ? (
              history.map((rec, index) => (
                <div 
                  key={index}
                  className={`flex items-center justify-between p-3 rounded-xl border ${
                    darkMode ? 'bg-[#020617]/50 border-slate-800' : 'bg-slate-50 border-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${
                      rec.status === 'Present'
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : rec.status === 'Pending Check-in'
                        ? 'bg-amber-500/10 text-amber-400'
                        : 'bg-rose-500/10 text-rose-400'
                    }`}>
                      {rec.status === 'Present' ? (
                        <CheckCircle className="h-4.5 w-4.5" />
                      ) : rec.status === 'Pending Check-in' ? (
                        <Clock className="h-4.5 w-4.5 animate-pulse text-amber-400" />
                      ) : (
                        <XCircle className="h-4.5 w-4.5" />
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white font-sans">{rec.date}</p>
                      <p className="text-[10px] text-slate-400 font-sans">
                        {rec.status === 'Pending Check-in' ? 'Awaiting check-in' : `Checked Log: ${rec.time}`}
                      </p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-sans scale-[0.9] origin-right ${
                    rec.status === 'Present'
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : rec.status === 'Pending Check-in'
                      ? 'bg-amber-500/10 text-amber-400'
                      : 'bg-rose-500/10 text-rose-400'
                  }`}>
                    {rec.status}
                  </span>
                </div>
              ))
            ) : (
              <div className="h-full flex items-center justify-center text-center py-10">
                <p className="text-xs text-gray-400">No attendance logs available.</p>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Attendance Modal Form */}
      <AnimatePresence>
        {marking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMarking(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              id="attendance-modal-backdrop"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`relative w-full max-w-md p-6 rounded-3xl border shadow-2xl z-10 ${
                darkMode ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-white border-slate-200 text-slate-800'
              }`}
              id="attendance-form-modal"
            >
              {attSuccess ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <div className="h-16 w-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle className="h-10 w-10 animate-bounce" />
                  </div>
                  <h3 className="text-xl font-bold">Attendance Logged Successfully</h3>
                  <p className="text-xs text-gray-400 mt-2">All school registers have been synchronized.</p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h3 className="text-xl font-bold">Mark School Attendance</h3>
                      <p className="text-xs text-gray-400 mt-0.5">EduTrack Pro • Verified Check-In</p>
                    </div>
                  </div>

                  <form onSubmit={handleMarkAttendance} className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Full Name</label>
                      <input
                        type="text"
                        required
                        value={attName}
                        onChange={(e) => setAttName(e.target.value)}
                        className={`w-full px-3 py-2.5 rounded-xl text-xs border focus:ring-1 focus:ring-indigo-500 focus:outline-none ${
                          darkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-slate-55 border-slate-200'
                        }`}
                        id="att-fullName-input"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Teacher ID</label>
                        <input
                          type="text"
                          required
                          value={attID}
                          onChange={(e) => setAttID(e.target.value)}
                          className={`w-full px-3 py-2.5 rounded-xl text-xs border focus:ring-1 focus:ring-indigo-500 focus:outline-none ${
                            darkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-slate-55 border-slate-200'
                          }`}
                          id="att-teacherId-input"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Subject</label>
                        <input
                          type="text"
                          required
                          value={attSubject}
                          onChange={(e) => setAttSubject(e.target.value)}
                          className={`w-full px-3 py-2.5 rounded-xl text-xs border focus:ring-1 focus:ring-indigo-500 focus:outline-none ${
                            darkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-slate-55 border-slate-200'
                          }`}
                          id="att-subject-input"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Contact Number</label>
                      <input
                        type="text"
                        required
                        value={attContact}
                        onChange={(e) => setAttContact(e.target.value)}
                        className={`w-full px-3 py-2.5 rounded-xl text-xs border focus:ring-1 focus:ring-indigo-500 focus:outline-none ${
                          darkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-slate-55 border-slate-200'
                        }`}
                        id="att-contactNumber-input"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div className={`p-3 rounded-xl border flex items-center gap-2 ${
                        darkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-slate-50 border-slate-100'
                      }`}>
                        <Calendar className="h-4.5 w-4.5 text-indigo-500 shrink-0" />
                        <div>
                          <span className="text-[10px] text-gray-400 block leading-none">Auto Date</span>
                          <span className="text-xs font-bold">{attDate}</span>
                        </div>
                      </div>

                      <div className={`p-3 rounded-xl border flex items-center gap-2 ${
                        darkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-slate-50 border-slate-100'
                      }`}>
                        <Clock className="h-4.5 w-4.5 text-indigo-500 shrink-0" />
                        <div>
                          <span className="text-[10px] text-gray-400 block leading-none">Auto Time</span>
                          <span className="text-xs font-bold">{attTime}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2.5 pt-3">
                      <button
                        type="submit"
                        className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-650 hover:from-violet-500 hover:to-indigo-550 text-white text-xs font-bold shadow-lg shadow-violet-500/15 active:scale-95 transition-all text-center cursor-pointer"
                        id="submit-attendance-btn"
                      >
                        Submit Attendance Log
                      </button>
                      <button
                        type="button"
                        onClick={() => setMarking(false)}
                        className={`py-3 px-4 rounded-xl border text-xs font-semibold active:scale-95 transition-all ${
                          darkMode ? 'bg-zinc-850 hover:bg-zinc-800 border-zinc-700 text-zinc-100' : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                        }`}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
