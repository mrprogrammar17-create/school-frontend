import React, { useState } from 'react';
import { 
  Search, 
  CheckCircle, 
  XCircle, 
  Calendar, 
  Phone,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';
import { AttendanceRecord, AttendanceStats } from '../types.ts';

interface AttendanceSearchViewProps {
  user: any;
  darkMode: boolean;
}

export default function AttendanceSearchView({ user, darkMode }: AttendanceSearchViewProps) {
  const [contactNumber, setContactNumber] = useState('');
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [stats, setStats] = useState<AttendanceStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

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

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactNumber.trim()) {
      setError('Please enter a contact number');
      return;
    }

    setLoading(true);
    setError('');
    setSearched(true);
    
    try {
      const headers = getHeaders();
      const response = await fetch(`/api/attendance/search?contact=${encodeURIComponent(contactNumber)}`, {
        headers,
      });

      const data = await response.json();
      
      if (response.ok) {
        setRecords(data.records || []);
        setStats(data.stats || null);
      } else {
        setError(data.error || 'Failed to search attendance records');
        setRecords([]);
        setStats(null);
      }
    } catch (err: any) {
      setError('Network error searching records');
      setRecords([]);
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`space-y-6 max-w-full overflow-hidden ${darkMode ? 'text-zinc-100' : 'text-slate-800'}`}>
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black font-heading tracking-tight text-white">Attendance Lookup</h1>
        <p className="text-xs mt-1 text-slate-400 font-sans">
          EduTrack Pro • Search attendance records by contact number
        </p>
      </div>

      {/* Search Form */}
      <div className={`p-6 rounded-3xl border transition-all duration-300 ${
        darkMode ? 'glass hover:border-slate-700/80' : 'bg-white border-slate-200/50 shadow-sm'
      }`}>
        <form onSubmit={handleSearch} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Contact Number</label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="e.g., +1 (555) 0100 or 03001234567"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                className={`w-full pl-10 pr-4 py-3 rounded-xl text-xs border focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all ${
                  darkMode ? 'bg-zinc-950 border-zinc-800 text-white placeholder-zinc-600' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-500'
                }`}
                id="contact-search-input"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-650 hover:from-violet-500 hover:to-indigo-550 disabled:from-slate-600 disabled:to-slate-700 text-white text-xs font-bold shadow-lg shadow-violet-500/15 active:scale-95 transition-all cursor-pointer"
            id="search-attendance-btn"
          >
            {loading ? 'Searching...' : 'Search Records'}
          </button>
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-xl border flex items-start gap-3 ${
            darkMode ? 'bg-rose-950/30 border-rose-500/35 text-rose-200' : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <p className="text-xs font-medium">{error}</p>
        </motion.div>
      )}

      {/* Results */}
      {searched && !loading && (
        <>
          {/* Stats Summary */}
          {stats && (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className={`p-4 rounded-2xl border text-center ${
                darkMode ? 'glass border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <p className="text-xs text-slate-400 font-sans uppercase">Total Days</p>
                <p className="text-2xl font-bold text-white mt-2">{stats.totalDays}</p>
              </div>
              <div className={`p-4 rounded-2xl border text-center ${
                darkMode ? 'glass border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <p className="text-xs text-emerald-400 font-sans uppercase">Present</p>
                <p className="text-2xl font-bold text-emerald-400 mt-2">{stats.present}</p>
              </div>
              <div className={`p-4 rounded-2xl border text-center ${
                darkMode ? 'glass border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <p className="text-xs text-rose-400 font-sans uppercase">Absent</p>
                <p className="text-2xl font-bold text-rose-400 mt-2">{stats.absent}</p>
              </div>
              <div className={`p-4 rounded-2xl border text-center ${
                darkMode ? 'glass border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <p className="text-xs text-indigo-400 font-sans uppercase">Rate</p>
                <p className="text-2xl font-bold text-indigo-400 mt-2">{stats.percentage}%</p>
              </div>
            </div>
          )}

          {/* Records Table */}
          <div className={`p-6 rounded-3xl border transition-all duration-300 ${
            darkMode ? 'glass hover:border-slate-700/80' : 'bg-white border-slate-200/50 shadow-sm'
          }`}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xs font-bold tracking-wider text-slate-400 uppercase font-sans">
                Attendance Records ({records.length})
              </h2>
              <TrendingUp className="h-4 w-4 text-indigo-400" />
            </div>

            {records.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800/80 text-slate-400 font-bold uppercase tracking-widest font-sans">
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Time</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Teacher</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40">
                    {records.map((record, index) => (
                      <tr key={index} className="hover:bg-slate-50 dark:hover:bg-indigo-500/5 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-white font-sans">{record.date}</td>
                        <td className="py-3.5 px-4 font-medium text-slate-400 font-sans">{record.time}</td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold uppercase text-[9px] font-sans ${
                            record.status === 'Present'
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : 'bg-rose-500/10 text-rose-400'
                          }`}>
                            {record.status === 'Present' ? (
                              <CheckCircle className="h-3 w-3" />
                            ) : (
                              <XCircle className="h-3 w-3" />
                            )}
                            <span>{record.status}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-300 font-sans">{record.fullName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-10">
                <p className="text-xs text-slate-400 font-sans">No records found for this contact number.</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
