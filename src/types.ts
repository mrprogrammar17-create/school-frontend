export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  role: 'teacher' | 'admin';
  fullName: string;
  createdAt: string;
}

export interface TeacherProfile {
  id: number;
  userId?: number;
  teacherId: string;
  fullName: string;
  contactNumber: string;
  subject: string;
  email?: string;
}

export interface StudentRecord {
  id: number;
  fullName: string;
  parentName: string;
  contactNumber: string;
  className: string;
  address: string;
  createdAt: string;
}

export interface AttendanceRecord {
  id?: number;
  teacherIdStr: string;
  fullName: string;
  contactNumber: string;
  subject: string;
  date: string;
  time: string;
  status: 'Present' | 'Absent';
  isAutoAbsent?: boolean;
}

export interface AttendanceStats {
  present: number;
  absent: number;
  percentage: number;
  totalDays: number;
}

export interface MonthlyReportItem {
  month: string;
  monthKey: string;
  present: number;
  absent: number;
  percentage: number;
}

export interface AdmissionApplication {
  id: number;
  studentName: string;
  parentName: string;
  contactNumber: string;
  classSelection: string;
  address: string;
  documentsUrl?: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
}

export type ViewType = 'home' | 'login' | 'signup' | 'forgot' | 'dashboard' | 'admission' | 'history' | 'admin' | 'attendance-search';

export interface AdminStats {
  overview: {
    teachers: number;
    students: number;
    admissions: number;
    activeAttendanceRate: string;
  };
  recentAdmissions: AdmissionApplication[];
  recentAttendanceLogs: AttendanceRecord[];
  teachers: TeacherProfile[];
}
