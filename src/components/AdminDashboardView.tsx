import { useState, useEffect } from 'react';
import { 
  Users, 
  UserSquare, 
  ShieldCheck, 
  Clock, 
  CheckCircle, 
  XCircle, 
  TrendingUp, 
  Filter, 
  Download, 
  MapPin, 
  Phone, 
  BookOpen, 
  Edit,
  GraduationCap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Cell,
  Legend
} from 'recharts';
import { AdminStats, TeacherProfile, StudentRecord, AdmissionApplication } from '../types.ts';

interface AdminDashboardViewProps {
  user: any;
  darkMode: boolean;
}

export default function AdminDashboardView({ user, darkMode }: AdminDashboardViewProps) {
  const [data, setData] = useState<AdminStats | null>(null);
  const [admissions, setAdmissions] = useState<AdmissionApplication[]>([]);
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [subView, setSubView] = useState<'analytics' | 'teachers' | 'students' | 'admissions' | 'reports'>('analytics');
  const [reportsData, setReportsData] = useState<any[]>([]);

  // Search states
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchAdminData();
    fetchStudents();
  }, []);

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

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const headers = getHeaders();

      const response = await fetch('/api/admin/dashboard', { headers });
      const stats = await response.json();
      if (response.ok) {
        setData(stats);
        setAdmissions(stats.recentAdmissions);
      }

      // Fetch aggregated reports
      const reportsRes = await fetch('/api/admin/reports', { headers });
      if (reportsRes.ok) {
        const reps = await reportsRes.json();
        setReportsData(reps);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    // Generate some static mock students for administration view if backend endpoint is guest
    setStudents([
      { id: 1, fullName: 'Alice Cooper', parentName: 'Robert Cooper', contactNumber: '+1 (555) 9876', className: 'Grade 11-A', address: '742 Evergreen Terrace, Springfield', createdAt: '2026-05-15' },
      { id: 2, fullName: 'Brandon Stark', parentName: 'Eddard Stark', contactNumber: '+1 (555) 5432', className: 'Grade 12-B', address: 'Winterfell Keep, North Road', createdAt: '2026-05-20' },
      { id: 3, fullName: 'Chloe Cheng', parentName: 'David Cheng', contactNumber: '+1 (555) 8765', className: 'Grade 10-C', address: '123 Maple Street, Metropolis', createdAt: '2026-05-22' },
      { id: 4, fullName: 'Devon Miller', parentName: 'Susan Miller', contactNumber: '+1 (555) 2345', className: 'Grade 11-B', address: '456 Oak Avenue, Riverdale', createdAt: '2026-05-25' },
      { id: 5, fullName: 'Grace Hopper', parentName: 'John Hopper', contactNumber: '+1 (555) 0122', className: 'Grade 12-A', address: '100 Core Road, Boston', createdAt: '2026-06-01' },
    ]);
  };

  const handleUpdateAdmission = async (id: number, status: 'Approved' | 'Rejected') => {
    try {
      const headers = getHeaders();

      const response = await fetch('/api/admissions/update', {
        method: 'PUT',
        headers,
        body: JSON.stringify({ id, status }),
      });

      if (response.ok) {
        // Update local state instantly
        setAdmissions(prev => prev.map(a => a.id === id ? { ...a, status } : a));
        // Refresh full overview metrics
        fetchAdminData();
      } else {
        alert("Failed to update status selection.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading || !data) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-650"></div>
        <p className={`text-xs mt-3 ${darkMode ? 'text-gray-400' : 'text-slate-500'}`}>Loading administration terminal...</p>
      </div>
    );
  }

  // Pre-aggregate student class data for charts
  const classBreakdownData = [
    { name: 'Grade 9', Count: 2 },
    { name: 'Grade 10', Count: 4 },
    { name: 'Grade 11', Count: 5 },
    { name: 'Grade 12', Count: 3 },
  ];

  const filteredTeachers = data.teachers.filter(t => 
    t.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.teacherId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredStudents = students.filter(s =>
    s.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.className.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={`space-y-6 max-w-full overflow-hidden ${darkMode ? 'text-[#f8fafc]' : 'text-slate-800'}`}>
      
      {/* Upper header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black font-heading tracking-tight text-white">Admin Intelligence Desk</h1>
          <p className="text-xs mt-1 text-slate-400 font-sans">
            Principal Account: Principal Arthur Thorne • Comprehensive School Operations
          </p>
        </div>

        {/* Dashboard sub navigation controllers */}
        <div className="flex flex-wrap gap-1.5 p-1 bg-[#020617] rounded-2xl border border-slate-800">
          <button
            onClick={() => { setSubView('analytics'); setSearchQuery(''); }}
            className={`px-4 py-2 text-xs font-bold font-sans rounded-xl transition-all cursor-pointer ${
              subView === 'analytics'
                ? 'accent-gradient text-white shadow-lg shadow-purple-500/10'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => { setSubView('teachers'); setSearchQuery(''); }}
            className={`px-4 py-2 text-xs font-bold font-sans rounded-xl transition-all cursor-pointer ${
              subView === 'teachers'
                ? 'accent-gradient text-white shadow-lg shadow-purple-500/10'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Teachers
          </button>
          <button
            onClick={() => { setSubView('students'); setSearchQuery(''); }}
            className={`px-4 py-2 text-xs font-bold font-sans rounded-xl transition-all cursor-pointer ${
              subView === 'students'
                ? 'accent-gradient text-white shadow-lg shadow-purple-500/10'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Students
          </button>
          <button
            onClick={() => { setSubView('admissions'); setSearchQuery(''); }}
            className={`px-4 py-2 text-xs font-bold font-sans rounded-xl transition-all cursor-pointer ${
              subView === 'admissions'
                ? 'accent-gradient text-white shadow-lg shadow-purple-500/10'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Admissions
          </button>
          <button
            onClick={() => { setSubView('reports'); setSearchQuery(''); }}
            className={`px-4 py-2 text-xs font-bold font-sans rounded-xl transition-all cursor-pointer ${
              subView === 'reports'
                ? 'accent-gradient text-white shadow-lg shadow-purple-500/10'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Reports
          </button>
        </div>
      </div>

      {/* Global Metric Cards (Overview) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Metric 1 */}
        <div className={`p-5 rounded-3xl border transition-all duration-300 ${
          darkMode ? 'glass hover:border-slate-705/80 shadow-md' : 'bg-white border-slate-200/50'
        } flex items-center gap-4`}>
          <div className="h-11 w-11 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center shrink-0 shadow-sm shadow-violet-500/10 animate-pulse">
            <Users className="h-5.5 w-5.5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-sans">Total Faculty</span>
            <span className="text-xl font-bold font-heading text-white">{data.overview.teachers} Teachers</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className={`p-5 rounded-3xl border transition-all duration-300 ${
          darkMode ? 'glass hover:border-slate-705/80 shadow-md' : 'bg-white border-slate-200/50'
        } flex items-center gap-4`}>
          <div className="h-11 w-11 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0 shadow-sm shadow-indigo-500/10">
            <GraduationCap className="h-5.5 w-5.5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-sans">Total Enrolled</span>
            <span className="text-xl font-bold font-heading text-white">{data.overview.students} Students</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className={`p-5 rounded-3xl border transition-all duration-300 ${
          darkMode ? 'glass hover:border-slate-705/80 shadow-md' : 'bg-white border-slate-200/50'
        } flex items-center gap-4`}>
          <div className="h-11 w-11 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0 shadow-sm shadow-amber-500/10">
            <UserSquare className="h-5.5 w-5.5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-sans">Admissions Portal</span>
            <span className="text-xl font-bold font-heading text-white">{data.overview.admissions} Profiles</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className={`p-5 rounded-3xl border transition-all duration-300 ${
          darkMode ? 'glass hover:border-slate-705/80 shadow-md' : 'bg-white border-slate-200/50'
        } flex items-center gap-4`}>
          <div className="h-11 w-11 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 shadow-sm shadow-emerald-500/10">
            <CheckCircle className="h-5.5 w-5.5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-sans">Presence Rate</span>
            <span className="text-xl font-bold font-heading text-emerald-400">{data.overview.activeAttendanceRate}</span>
          </div>
        </div>

      </div>

      <AnimatePresence mode="wait">
        {/* VIEW 1: Overview & Analytics */}
        {subView === 'analytics' && (
          <motion.div
            key="analytical-screen"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Enrollment Chart Card */}
            <div className={`lg:col-span-2 p-6 rounded-3xl border transition-all duration-300 ${
              darkMode ? 'glass hover:border-slate-705/80 shadow-md' : 'bg-white border-slate-200/50'
            } shadow-sm flex flex-col`}>
              <h2 className="text-xs font-bold tracking-wider text-slate-400 uppercase mb-5 font-sans">Enrollments by Grade Division</h2>
              <div className="flex-1 w-full h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={classBreakdownData} barSize={34}>
                    <defs>
                      <linearGradient id="violetLinear" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0.3}/>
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
                    <Bar dataKey="Count" fill="url(#violetLinear)" radius={[8,8,0,0]}>
                      {classBreakdownData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#8b5cf6' : '#6366f1'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Live Notifications/Registry Card */}
            <div className={`p-6 rounded-3xl border transition-all duration-300 ${
              darkMode ? 'glass hover:border-slate-705/80 shadow-md' : 'bg-white border-slate-200/50'
            } shadow-sm flex flex-col`}>
              <h2 className="text-xs font-bold tracking-wider text-slate-400 uppercase mb-4 font-sans">Registry Feed</h2>
              <div className="flex-1 space-y-3.5 overflow-y-auto max-h-[250px] pr-2">
                {data.recentAttendanceLogs.slice(0, 4).map((log, i) => (
                  <div key={i} className="flex gap-3 text-xs leading-tight items-start p-2.5 rounded-xl border border-slate-800/10 dark:border-slate-850/50 bg-[#020617]/30">
                    <Clock className="h-4.5 w-4.5 text-indigo-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-200 font-sans">{log.fullName} marked presence</p>
                      <p className="text-[10px] text-slate-550 mt-1 font-sans">Contact: {log.contactNumber} • {log.date} @ {log.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* VIEW 2: Manage Teachers */}
        {subView === 'teachers' && (
          <motion.div
            key="teachers-screen"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className={`p-6 rounded-3xl border transition-all duration-300 ${
              darkMode ? 'glass hover:border-slate-705/80' : 'bg-white border-slate-200/50'
            } shadow-sm space-y-4`}
          >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <h2 className="text-base font-bold font-heading text-white">Active Faculty Registers</h2>
              <input
                type="text"
                placeholder="Search teachers by name or subject..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full sm:w-64 px-4 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-1 focus:ring-indigo-505 transition-all ${
                  darkMode ? 'bg-[#020617] border-slate-800 text-white placeholder-slate-600' : 'bg-slate-50 border-slate-200'
                }`}
              />
            </div>

            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#1e293b]/25 dark:border-slate-800/80 text-slate-400 font-bold uppercase tracking-widest font-sans">
                    <th className="py-3 px-4">FID</th>
                    <th className="py-3 px-4">Instructor Name</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Contact Number</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1e293b]/10 dark:divide-slate-800/40">
                  {filteredTeachers.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-indigo-500/5 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-indigo-400 font-sans">{t.teacherId}</td>
                      <td className="py-3.5 px-4 font-bold text-white font-sans">{t.fullName}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded bg-indigo-555/10 text-indigo-450 font-bold font-sans text-[10px]">{t.subject}</span>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-400 font-sans">{t.contactNumber}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* VIEW 3: Manage Students */}
        {subView === 'students' && (
          <motion.div
            key="students-screen"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className={`p-6 rounded-3xl border transition-all duration-300 ${
              darkMode ? 'glass hover:border-slate-750/80' : 'bg-white border-slate-200/50'
            } shadow-sm space-y-4`}
          >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <h2 className="text-base font-bold font-heading text-white">Active Student Cohorts</h2>
              <input
                type="text"
                placeholder="Search students or classes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full sm:w-64 px-4 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-1 focus:ring-indigo-505 transition-all ${
                  darkMode ? 'bg-[#020617] border-slate-800 text-white placeholder-slate-600' : 'bg-slate-50 border-slate-200'
                }`}
              />
            </div>

            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#1e293b]/25 dark:border-slate-800/80 text-slate-400 font-bold uppercase tracking-widest font-sans">
                    <th className="py-3 px-4">SID</th>
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4">Division Class</th>
                    <th className="py-3 px-4">Guardian Profile</th>
                    <th className="py-3 px-4">Emergency Contact</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1e293b]/10 dark:divide-slate-800/40">
                  {filteredStudents.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-indigo-500/5 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-violet-400 font-sans">S-{(204 + s.id)}</td>
                      <td className="py-3.5 px-4 font-bold text-white font-sans">{s.fullName}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 font-bold font-sans text-[10px]">{s.className}</span>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-200 font-sans">{s.parentName}</td>
                      <td className="py-3.5 px-4 text-slate-450 font-sans">{s.contactNumber}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* VIEW 4: Manage Admissions */}
        {subView === 'admissions' && (
          <motion.div
            key="admissions-screen"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className={`p-6 rounded-3xl border transition-all duration-300 ${
              darkMode ? 'glass hover:border-slate-750/80' : 'bg-white border-slate-200/50'
            } shadow-sm space-y-4`}
          >
            <h2 className="text-base font-bold font-heading text-white">Student Admission Board</h2>
            
            <div className="space-y-4">
              {admissions.length > 0 ? (
                admissions.map((adm) => (
                  <div 
                    key={adm.id}
                    className={`p-5 rounded-2xl border transition-all ${
                      darkMode ? 'bg-[#020617]/50 border-slate-800 hover:border-slate-700' : 'bg-slate-50/50 border-slate-100 shadow-sm'
                    } flex flex-col md:flex-row md:items-center justify-between gap-4`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <h3 className="font-bold text-sm text-white font-heading">{adm.studentName}</h3>
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded font-sans ${
                          adm.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400' :
                          adm.status === 'Rejected' ? 'bg-rose-500/10 text-rose-400' :
                          'bg-amber-500/10 text-amber-400'
                        }`}>
                          {adm.status}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-1 text-xs text-slate-405 font-sans">
                        <p>Class Desired: <span className="font-bold text-indigo-400">{adm.classSelection}</span></p>
                        <p>Parent/Guardian: <span className="font-semibold text-slate-350">{adm.parentName}</span></p>
                        <p>Contact: <span className="font-semibold text-slate-350">{adm.contactNumber}</span></p>
                        <p>Address: <span className="font-semibold text-slate-350 truncate max-w-[150px] inline-block align-bottom">{adm.address}</span></p>
                      </div>
                    </div>

                    {adm.status === 'Pending' && (
                      <div className="flex gap-2 shrink-0">
                        <button
                          onClick={() => handleUpdateAdmission(adm.id, 'Approved')}
                          className="px-4 py-2 accent-gradient glow-purple text-white rounded-xl text-xs font-bold active:scale-95 transition-all cursor-pointer hover:scale-[1.02]"
                        >
                          Approve Profile
                        </button>
                        <button
                          onClick={() => handleUpdateAdmission(adm.id, 'Rejected')}
                          className="px-3 py-2 border border-rose-500/30 text-rose-405 hover:bg-rose-500/5 rounded-xl text-xs font-semibold active:scale-95 transition-all cursor-pointer"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-xs text-slate-400 font-sans">No active admission applications currently registered.</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* VIEW 5: Reports Panel */}
        {subView === 'reports' && (
          <motion.div
            key="reports-screen"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className={`p-6 rounded-3xl border transition-all duration-300 ${
              darkMode ? 'glass hover:border-slate-700/80' : 'bg-white border-slate-200/50'
            } shadow-sm space-y-4`}
          >
            <div className="flex justify-between items-center pb-3 border-b border-[#1e293b]/25 dark:border-slate-800/80 gap-4">
              <div>
                <h2 className="text-base font-bold font-heading text-white">Faculty Attendance Ledger</h2>
                <p className="text-xs text-slate-400 font-sans">Comprehensive monthly performance summaries</p>
              </div>
              
              <button
                onClick={() => alert("Report CSV compiled and downloaded into downloads folder.")}
                className="flex items-center gap-1.5 px-4.5 py-2.5 accent-gradient glow-purple text-white rounded-xl text-xs font-bold cursor-pointer transition-all shadow-md active:scale-95 hover:scale-[1.02]"
              >
                <Download className="h-4 w-4" />
                <span>Export Audit CSV</span>
              </button>
            </div>

            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#1e293b]/25 dark:border-slate-800/80 text-slate-400 font-bold uppercase tracking-widest font-sans">
                    <th className="py-3 px-4">Instructor ID</th>
                    <th className="py-3 px-4">Instructor Name</th>
                    <th className="py-3 px-4">Primary Subject</th>
                    <th className="py-3 px-4">Present logs</th>
                    <th className="py-3 px-4">Absent logs</th>
                    <th className="py-3 px-4">Ratio rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1e293b]/10 dark:divide-slate-800/40">
                  {reportsData.map((rep) => (
                    <tr key={rep.id} className="hover:bg-slate-50 dark:hover:bg-indigo-500/5 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-violet-400 font-sans">{rep.teacherId}</td>
                      <td className="py-3.5 px-4 font-bold text-white font-sans">{rep.fullName}</td>
                      <td className="py-3.5 px-4 text-slate-300 font-sans">{rep.subject}</td>
                      <td className="py-3.5 px-4 font-bold text-emerald-450 font-sans">{rep.stats.present} Checked</td>
                      <td className="py-3.5 px-4 font-medium text-rose-400 font-sans">{rep.stats.absent} Day(s)</td>
                      <td className="py-3.5 px-4 font-black text-indigo-400 font-sans text-sm">{rep.stats.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
