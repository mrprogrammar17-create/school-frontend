import React, { useState } from 'react';
import { 
  UserSquare, 
  MapPin, 
  Phone, 
  BookOpen, 
  Upload, 
  FileCheck, 
  Search, 
  CheckCircle,
  XCircle,
  Clock,
  Briefcase,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AdmissionApplication } from '../types.ts';

interface AdmissionFormViewProps {
  darkMode: boolean;
}

export default function AdmissionFormView({ darkMode }: AdmissionFormViewProps) {
  // Form states
  const [studentName, setStudentName] = useState('');
  const [parentName, setParentName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [classSelection, setClassSelection] = useState('Grade 9-A');
  const [address, setAddress] = useState('');
  const [documentName, setDocumentName] = useState<string | null>(null);

  // Status message states
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Status tracking states
  const [searchQuery, setSearchQuery] = useState('');
  const [trackedApp, setTrackedApp] = useState<AdmissionApplication | null>(null);
  const [searched, setSearched] = useState(false);

  // List of local mock applications to allow immediate tracking of submitted files
  const [submittedList, setSubmittedList] = useState<AdmissionApplication[]>([]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccess(false);

    try {
      const response = await fetch('/api/admissions/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName,
          parentName,
          contactNumber,
          classSelection,
          address,
          documentsUrl: documentName || 'uploaded_transcript_academic.pdf',
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setSuccess(true);
        // Add to local list for immediate tracking
        const newApp: AdmissionApplication = {
          id: data.admission.id,
          studentName,
          parentName,
          contactNumber,
          classSelection,
          address,
          documentsUrl: documentName || 'uploaded_transcript_academic.pdf',
          status: 'Pending',
          createdAt: new Date().toISOString(),
        };
        setSubmittedList(prev => [newApp, ...prev]);

        // Reset fields
        setStudentName('');
        setParentName('');
        setContactNumber('');
        setAddress('');
        setDocumentName(null);

        // Turn off success animation after 3s
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setErrorMsg(data.error || "Submission failed.");
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to connect to school server.");
    } finally {
      setLoading(false);
    }
  };

  const handleTrack = async () => {
    if (!searchQuery) return;
    setSearched(true);
    setTrackedApp(null);

    // 1. Check local submissions list
    const foundLocal = submittedList.find(
      a => a.studentName.toLowerCase().includes(searchQuery.toLowerCase()) || 
           a.contactNumber.includes(searchQuery)
    );
    if (foundLocal) {
      setTrackedApp(foundLocal);
      return;
    }

    // 2. Query server for admission list (uses the bypass or mock if auth token not linked)
    try {
      const response = await fetch('/api/admissions', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer demo_token' // use standard credentials bypass
        }
      });
      if (response.ok) {
        const list: AdmissionApplication[] = await response.json();
        const foundServer = list.find(
          a => a.studentName.toLowerCase().includes(searchQuery.toLowerCase()) || 
               a.contactNumber.includes(searchQuery)
        );
        if (foundServer) {
          setTrackedApp(foundServer);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setDocumentName(e.target.files[0].name);
    }
  };

  return (
    <div className={`space-y-8 max-w-full overflow-hidden ${darkMode ? 'text-[#f8fafc]' : 'text-slate-800'}`}>
      
      {/* Intro header */}
      <div>
        <h1 className="text-3xl font-black font-heading tracking-tight text-white mb-1">Student Admission Desk</h1>
        <p className="text-xs mt-1 text-slate-400 font-sans">
          EduTrack Pro • Public Application Portal & Status Tracker
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Card FORM: Apply Online */}
        <div className={`p-6 rounded-3xl border transition-all duration-300 ${
          darkMode ? 'glass hover:border-slate-700/80' : 'bg-white border-slate-200/50 shadow-sm'
        } space-y-5 relative overflow-hidden`}>
          
          <div className="flex items-center gap-2 mb-2 pb-4 border-b border-[#1e293b]/25 dark:border-slate-800/80">
            <UserSquare className="h-5 w-5 text-indigo-400" />
            <h2 className="text-xs font-bold tracking-wider text-slate-400 uppercase font-sans">Online Admission Sheet</h2>
          </div>

          <AnimatePresence mode="wait">
            {success ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center justify-center text-center py-12"
              >
                <div className="h-16 w-16 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mb-4 shadow-md shadow-emerald-500/5">
                  <CheckCircle className="h-10 w-10 animate-bounce" />
                </div>
                <h3 className="text-xl font-bold font-heading text-white">Application Received</h3>
                <p className="text-xs text-slate-400 mt-2 max-w-xs font-sans">
                  Your registration has been logged. You may track processing updates using the sidebar instrument.
                </p>
              </motion.div>
            ) : (
              <motion.form
                onSubmit={handleApply}
                className="space-y-4"
                id="student-admission-form"
              >
                {errorMsg && (
                  <div className="p-3.5 rounded-xl border border-rose-500/30 bg-rose-500/5 text-rose-400 text-xs font-semibold">
                    {errorMsg}
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 font-sans">Student Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Oliver Twist"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className={`w-full px-4 py-2.5 rounded-xl text-xs border focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all ${
                      darkMode ? 'bg-[#020617] border-slate-800 text-white placeholder-slate-600' : 'bg-slate-55 border-slate-200 text-slate-900'
                    }`}
                    id="adm-studentName-input"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 font-sans">Parent / Guardian Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Agnes Twist"
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                      className={`w-full px-4 py-2.5 rounded-xl text-xs border focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all ${
                        darkMode ? 'bg-[#020617] border-slate-800 text-white placeholder-slate-600' : 'bg-slate-55 border-slate-200 text-slate-900'
                      }`}
                      id="adm-parentName-input"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 font-sans">Contact Phone</label>
                    <input
                      type="tel"
                      required
                      placeholder="+1 (555) 4321"
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value)}
                      className={`w-full px-4 py-2.5 rounded-xl text-xs border focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all ${
                        darkMode ? 'bg-[#020617] border-slate-800 text-white placeholder-slate-600' : 'bg-slate-55 border-slate-200 text-slate-900'
                      }`}
                      id="adm-contactNumber-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 font-sans">Class Desired</label>
                  <select
                    value={classSelection}
                    onChange={(e) => setClassSelection(e.target.value)}
                    className={`w-full px-4 py-2.5 rounded-xl text-xs border focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all cursor-pointer ${
                      darkMode ? 'bg-[#020617] border-slate-800 text-[#f8fafc]' : 'bg-slate-55 border-slate-200 text-slate-800'
                    }`}
                    id="adm-classSelection-select"
                  >
                    <option value="Grade 9-A" className="bg-[#0b0f19]">Grade 9 (Division A)</option>
                    <option value="Grade 10-A" className="bg-[#0b0f19]">Grade 10 (Division A)</option>
                    <option value="Grade 11-A" className="bg-[#0b0f19]">Grade 11 (Division A)</option>
                    <option value="Grade 12-A" className="bg-[#0b0f19]">Grade 12 (Division A)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 font-sans">Street Address</label>
                  <textarea
                    required
                    rows={2}
                    placeholder="Workhouse Lane, London"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className={`w-full px-4 py-2.5 rounded-xl text-xs border focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all ${
                      darkMode ? 'bg-[#020617] border-slate-800 text-white placeholder-slate-600' : 'bg-slate-55 border-slate-200 text-slate-900'
                    }`}
                    id="adm-address-input"
                  />
                </div>

                {/* File Upload zone */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 font-sans">Academic transcripts</label>
                  <div className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer relative hover:border-indigo-400 transition-all ${
                    darkMode ? 'bg-[#020617]/40 border-slate-800 hover:bg-[#020617]' : 'bg-slate-50 border-slate-200 hover:bg-slate-100/60'
                  }`}>
                    <input 
                      type="file" 
                      onChange={handleFileChange} 
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    <div className="flex flex-col items-center justify-center">
                      <Upload className="h-5 w-5 text-slate-500 mb-1" />
                      <p className="text-xs font-semibold text-indigo-400 font-sans">
                        {documentName ? documentName : 'Drag & drop or Click to choose file'}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-1 font-sans">PDF, JPG up to 5MB</p>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 rounded-xl accent-gradient glow-purple text-white font-heading font-bold shadow-lg active:scale-95 transition-all text-sm mt-3 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 hover:scale-[1.02]"
                  id="submit-register-admission"
                >
                  <FileCheck className="h-4.5 w-4.5" />
                  <span>{loading ? 'Submitting Forms...' : 'Apply for Admission'}</span>
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        {/* Card STATUS TRACKING */}
        <div className={`p-6 rounded-3xl border transition-all duration-300 ${
          darkMode ? 'glass hover:border-slate-700/80' : 'bg-white border-slate-200/50 shadow-sm'
        } space-y-5 flex flex-col`}>
          
          <div className="flex items-center gap-2 mb-2 pb-4 border-b border-[#1e293b]/25 dark:border-slate-800/80">
            <Search className="h-5 w-5 text-indigo-400" />
            <h2 className="text-xs font-bold tracking-wider text-slate-400 uppercase font-sans">Application Tracker</h2>
          </div>

          <p className="text-xs text-slate-400 font-sans">
            Type the applicant's name or contact phone below to query our active registry files.
          </p>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. Oliver Twist or +1 (555) 4321"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`flex-1 px-4 py-2.5 rounded-xl text-xs border focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all ${
                darkMode ? 'bg-[#020617] border-slate-800 text-white placeholder-slate-600' : 'bg-slate-55 border-slate-200 text-slate-900'
              }`}
              id="adm-trackSearch-input"
            />
            <button
              onClick={handleTrack}
              className="px-5 py-2.5 accent-gradient glow-purple text-white font-heading font-bold rounded-xl text-xs active:scale-95 transition-all outline-none cursor-pointer hover:scale-[1.02]"
              id="track-admission-submit"
            >
              Search
            </button>
          </div>

          <div className="flex-1 flex flex-col justify-center">
            <AnimatePresence mode="wait">
              {trackedApp ? (
                <motion.div
                  key="app-details"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`p-5 rounded-2xl border ${
                    darkMode ? 'bg-[#020617]/40 border-slate-800' : 'bg-slate-50 border-slate-100'
                  } space-y-4`}
                >
                  <div className="flex justify-between items-start pb-3 border-b border-[#1e293b]/10 dark:border-slate-800/60">
                    <div>
                      <h4 className="font-bold text-sm text-white font-heading">{trackedApp.studentName}</h4>
                      <p className="text-[10px] text-slate-500 mt-1 font-sans">ID: #{(1042 + trackedApp.id)} • Submitted: {new Date(trackedApp.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded font-sans ${
                      trackedApp.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400' :
                      trackedApp.status === 'Rejected' ? 'bg-rose-500/10 text-rose-400' :
                      'bg-amber-500/10 text-amber-400'
                    }`}>
                      {trackedApp.status}
                    </span>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div className="flex gap-2">
                      <span className="text-slate-500 shrink-0 w-24 font-sans">Class:</span>
                      <span className="font-semibold text-slate-200 font-sans">{trackedApp.classSelection}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-slate-500 shrink-0 w-24 font-sans">Parent Name:</span>
                      <span className="text-slate-200 font-sans">{trackedApp.parentName}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-slate-500 shrink-0 w-24 font-sans">Contact:</span>
                      <span className="text-slate-200 font-sans">{trackedApp.contactNumber}</span>
                    </div>
                  </div>

                  <div className="pt-2">
                    {trackedApp.status === 'Approved' ? (
                      <p className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 font-sans">
                        <CheckCircle className="h-4 w-4" />
                        <span>Seat Confirmed! Reporting instruction packet sent.</span>
                      </p>
                    ) : trackedApp.status === 'Rejected' ? (
                      <p className="text-[10px] text-rose-400 font-medium flex items-center gap-1 font-sans">
                        <XCircle className="h-4 w-4" />
                        <span>Seat full. Re-routing queue profile.</span>
                      </p>
                    ) : (
                      <p className="text-[10px] text-amber-400 font-medium flex items-center gap-1 animate-pulse font-sans">
                        <Clock className="h-4 w-4" />
                        <span>Academic credentials review in progress.</span>
                      </p>
                    )}
                  </div>
                </motion.div>
              ) : searched ? (
                <motion.div
                  key="no-app"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-10"
                >
                  <p className="text-xs text-slate-400 font-sans">No application found matching query.</p>
                </motion.div>
              ) : (
                <div className="text-center py-10 text-slate-500 text-xs font-sans">
                  Provide tracker query details to display processing stage.
                </div>
              )}
            </AnimatePresence>
          </div>

        </div>

      </div>

    </div>
  );
}
