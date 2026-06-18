import { 
  CalendarCheck, 
  ShieldCheck, 
  LineChart, 
  UserCheck, 
  BookOpen, 
  ArrowRight, 
  Sparkles,
  ShieldAlert,
  HelpCircle,
  FileSpreadsheet
} from 'lucide-react';
import { motion } from 'motion/react';

interface HomeViewProps {
  darkMode: boolean;
  onAction: (action: 'login' | 'signup' | 'admission') => void;
  user: any;
}

export default function HomeView({ darkMode, onAction, user }: HomeViewProps) {
  
  const features = [
    {
      title: "Teacher Attendance Tracking",
      desc: "Robust, double-encrypted instant check-ins. Track roster times, automatically backfill unsubmitted days as absent, and monitor logs visually.",
      icon: CalendarCheck,
      color: "from-violet-500 to-purple-650"
    },
    {
      title: "Online Student Admissions",
      desc: "Comprehensive public registration forms with transcript upload simulations, instant query tracker references, and administrator approval panels.",
      icon: UserCheck,
      color: "from-blue-500 to-indigo-650"
    },
    {
      title: "Corporate Analytics Dashboards",
      desc: "Rich visual charts and class grade distributions compiled automatically, monitoring overall school operational metrics in real time.",
      icon: LineChart,
      color: "from-fuchsia-500 to-pink-650"
    },
    {
      title: "Encrypted Secure Authentication",
      desc: "High-level Firebase credentials verify tokens, protect access control, isolate faculty scopes, and protect personal records.",
      icon: ShieldCheck,
      color: "from-emerald-500 to-teal-650"
    },
    {
      title: "Enterprise Attendance Reports",
      desc: "One-click CSV exports compiling full rosters, present/absent counts, and ratio metrics for school audits and administrative records.",
      icon: FileSpreadsheet,
      color: "from-amber-500 to-orange-655"
    }
  ];

  return (
    <div className={`space-y-16 py-8 relative ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>
      
      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-10 left-10 w-96 h-96 bg-indigo-500/5 rounded-full filter blur-3xl -z-10" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-500/5 rounded-full filter blur-3xl -z-10" />

      {/* Hero Section */}
      <section className="text-center max-w-3xl mx-auto space-y-6 px-4">
        
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#6366f1]/20 bg-[#6366f1]/5 text-xs text-indigo-400 font-heading font-bold mb-2 shadow-sm"
        >
          <Sparkles className="h-4 w-4 shrink-0 text-[#a855f7]" />
          <span>Announcing EduTrack Pro 2026</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight shrink-0 font-heading"
        >
          Modern School Management & <br className="hidden sm:inline" />
          <span className="accent-gradient bg-clip-text text-transparent">
            Attendance Solution
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className={`text-sm sm:text-base max-w-xl mx-auto font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}
        >
          An enterprise-grade orchestration portal for school administrators, teachers, and student registrations. Complete with automatic absent backfilling, analytics bento grids, and real Cloud SQL storage.
        </motion.p>

        {/* CTA triggers */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="flex flex-wrap items-center justify-center gap-3.5 pt-4"
        >
          {user ? (
            <button
              onClick={() => onAction(user.role === 'admin' ? 'admin' as any : 'dashboard' as any)}
              className="px-6 py-3 accent-gradient glow-purple text-white font-heading font-bold rounded-xl text-sm shadow-xl transition-all active:scale-95 cursor-pointer flex items-center gap-2 hover:scale-[1.02]"
              id="hero-go-to-portal"
            >
              <span>Go to Control Desk</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <>
              <button
                onClick={() => onAction('login')}
                className="px-6 py-3 accent-gradient glow-purple text-white font-heading font-bold rounded-xl text-sm shadow-xl transition-all active:scale-95 cursor-pointer flex items-center gap-2 hover:scale-[1.02]"
                id="hero-get-started"
              >
                <span>Access System Portal</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              
              <button
                onClick={() => onAction('admission')}
                className={`px-6 py-3 border font-semibold font-heading rounded-xl text-sm transition-all active:scale-95 cursor-pointer ${
                  darkMode 
                    ? 'hover:bg-white/5 border-slate-800 text-slate-100' 
                    : 'hover:bg-slate-50 border-slate-200 text-slate-800'
                }`}
                id="hero-apply-online"
              >
                Apply Online Seat
              </button>
            </>
          )}
        </motion.div>
      </section>

      {/* Features bento slot Section */}
      <section className="space-y-8 px-4 max-w-5xl mx-auto">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-black tracking-tight font-heading text-white">Enterprise Pillars</h2>
          <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>High-fidelity structures for administrative operations</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
          {features.map((feat, index) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className={`p-6 rounded-2xl flex flex-col justify-between hover:scale-[1.02] transition-all duration-300 ${
                  darkMode ? 'glass hover:border-slate-700/60' : 'bg-white border border-slate-200/40 shadow-sm'
                }`}
                id={`feature-card-${index}`}
              >
                <div>
                  <div className={`h-10 w-10 rounded-xl bg-gradient-to-tr ${feat.color} text-white flex items-center justify-center mb-4.5 glow-purple`}>
                    <Icon className="h-5.5 w-5.5" />
                  </div>
                  <h3 className="font-heading font-bold text-sm text-white">{feat.title}</h3>
                  <p className={`text-xs mt-2.5 leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {feat.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

    </div>
  );
}
