import { useState, useEffect } from 'react';
import { 
  CheckCircle, 
  XCircle, 
  Clock,
  Search, 
  Filter, 
  Download, 
  History, 
  CalendarMinus,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AttendanceRecord } from '../types.ts';

interface AttendanceHistoryViewProps {
  user: any;
  darkMode: boolean;
}

export default function AttendanceHistoryView({ user, darkMode }: AttendanceHistoryViewProps) {
  const [history, setHistory] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('all');

  useEffect(() => {
    fetchHistory();
  }, [user, selectedMonth]);

  const fetchHistory = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const headers: HeadersInit = { 'Content-Type': 'application/json' };
      if (user.uid === 'demo_user_id') {
        headers['x-demo-mode'] = 'true';
      } else if (user.token) {
        headers['Authorization'] = `Bearer ${user.token}`;
      } else {
        headers['Authorization'] = 'Bearer demo_token';
      }

      // Build url with month query param if not 'all'
      let url = '/api/attendance/history';
      if (selectedMonth !== 'all') {
        url += `?month=${selectedMonth}`;
      }

      const response = await fetch(url, { headers });
      const data = await response.json();
      if (response.ok) {
        setHistory(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    // Generate simple csv schema mock download
    const csvContent = [
      ["Date", "Time", "Status", "Source"],
      ...history.map(r => [r.date, r.time, r.status, r.isAutoAbsent ? "Auto-backfilled" : "Manual Checked"])
    ].map(e => e.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `EduTrack_Attendance_${user?.fullName || 'Faculty'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter local logs based on search query
  const filteredHistory = history.filter(r => 
    r.date.includes(searchQuery) || 
    r.status.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={`space-y-6 max-w-full overflow-hidden ${darkMode ? 'text-zinc-100' : 'text-slate-800'}`}>
      
      {/* Upper header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black font-heading tracking-tight text-white">Attendance Records</h1>
          <p className="text-xs mt-1 text-slate-400 font-sans">
            EduTrack Pro • Faculty Ledger Files
          </p>
        </div>

        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 px-4.5 py-2.5 accent-gradient glow-purple text-white rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer self-start hover:scale-[1.02]"
          id="export-attendance-csv-btn"
        >
          <Download className="h-4 w-4" />
          <span>Export Records</span>
        </button>
      </div>

      {/* Control panel (Filter and Search) */}
      <div className={`p-4 rounded-3xl border transition-all duration-300 ${
        darkMode ? 'glass hover:border-slate-700/80' : 'bg-white border border-slate-200 shadow-sm'
      } flex flex-col sm:flex-row gap-4`}>
        
        {/* Search */}
        <div className="flex-1 relative">
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search records by date (YYYY-MM-DD) or status..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full pl-10.5 pr-4 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-1 focus:ring-indigo-550 transition-all ${
              darkMode ? 'bg-[#020617] border-slate-800 text-white placeholder-slate-600' : 'bg-slate-50 border-slate-200 text-slate-900'
            }`}
            id="history-search-input"
          />
        </div>

        {/* Filter Month */}
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-500 shrink-0" />
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className={`px-3 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-1 focus:ring-indigo-550 transition-all cursor-pointer ${
              darkMode ? 'bg-[#020617] border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
            id="history-month-filter-select"
          >
            <option value="all" className="bg-[#0b0f19]">All Dates</option>
            <option value="2026-06" className="bg-[#0b0f19]">June 2026</option>
            <option value="2026-05" className="bg-[#0b0f19]">May 2026</option>
            <option value="2026-04" className="bg-[#0b0f19]">April 2026</option>
          </select>
        </div>

      </div>

      {/* Audit table box */}
      <div className={`p-6 rounded-3xl border transition-all duration-300 ${
        darkMode ? 'glass hover:border-slate-700/80' : 'bg-white border border-slate-200 shadow-sm'
      }`}>
        
        {loading ? (
          <div className="flex flex-col items-center justify-center py-10">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-650"></div>
            <p className="text-[10px] mt-2 text-slate-400 font-sans">Loading catalog logs...</p>
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            {filteredHistory.length > 0 ? (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#1e293b]/25 dark:border-slate-800/80 text-slate-400 font-bold uppercase tracking-widest font-sans">
                    <th className="py-3 px-4">Date Registered</th>
                    <th className="py-3 px-4">Clocked Time</th>
                    <th className="py-3 px-4">Checked Status</th>
                    <th className="py-3 px-4">Verification Entry</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1e293b]/10 dark:divide-slate-800/40">
                  {filteredHistory.map((item, index) => (
                    <tr 
                      key={index}
                      className="hover:bg-slate-50 dark:hover:bg-indigo-500/5 transition-colors"
                      id={`attendance-row-${index}`}
                    >
                      <td className="py-3.5 px-4 font-bold text-white font-sans">{item.date}</td>
                      <td className="py-3.5 px-4 font-medium text-slate-400 font-sans">{item.time}</td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold uppercase text-[9px] font-sans ${
                          item.status === 'Present'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : item.status === 'Pending Check-in'
                            ? 'bg-amber-500/10 text-amber-400'
                            : 'bg-rose-500/10 text-rose-400'
                        }`}>
                          {item.status === 'Present' ? (
                            <CheckCircle className="h-3 w-3" />
                          ) : item.status === 'Pending Check-in' ? (
                            <Clock className="h-3 w-3 animate-pulse" />
                          ) : (
                            <XCircle className="h-3 w-3" />
                          )}
                          <span>{item.status}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 font-sans">
                        {item.status === 'Pending Check-in' ? (
                          <span className="text-amber-400 font-semibold text-[10px]">
                            Awaiting register check-in
                          </span>
                        ) : item.isAutoAbsent ? (
                          <span className="text-amber-400/80 font-semibold text-[10px]">
                            Auto-marked Absent (No check-in)
                          </span>
                        ) : (
                          <span className="text-emerald-400 font-medium">
                            System verified
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-center py-12 flex flex-col items-center justify-center">
                <CalendarMinus className="h-8 w-8 text-slate-500 mb-2.5" />
                <p className="text-xs text-slate-400 font-sans font-medium">No checked logs match chosen filters.</p>
              </div>
            )}
          </div>
        )}

      </div>

    </div>
  );
}
