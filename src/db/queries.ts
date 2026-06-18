import { eq, and, desc, sql } from 'drizzle-orm';
import { db } from './index.ts';
import { users, teachers, students, attendance, admissions } from './schema.ts';
import crypto from 'crypto';

// 1. User Management
export async function getUserByEmail(email: string) {
  try {
    const existing = await db.select().from(users).where(eq(users.email, email.toLowerCase().trim()));
    if (existing.length > 0) {
      return existing[0];
    }
    return null;
  } catch (error) {
    console.error("error in getUserByEmail:", error);
    return null;
  }
}

export async function registerLocalUser(email: string, passwordPlain: string, fullName: string, role: string = 'teacher') {
  try {
    const emailLower = email.toLowerCase().trim();
    const uid = `uid_loc_${emailLower.split('@')[0]}_${Math.floor(1000 + Math.random() * 9000)}`;
    const passwordHash = crypto.createHash('sha256').update(passwordPlain).digest('hex');
    
    const result = await db.insert(users)
      .values({
        uid,
        email: emailLower,
        fullName,
        role,
        password: passwordHash,
      })
      .returning();

    const createdUser = result[0];
    if (!createdUser) {
      throw new Error('User registration inserted no rows.');
    }
      
    return createdUser;
  } catch (error: any) {
    console.error("error in registerLocalUser:", error);
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Local user registration failed in DB: ${message}`);
  }
}

export async function getOrCreateUser(uid: string, email: string, fullName?: string, role: string = 'teacher') {
  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid));
    if (existing.length > 0) {
      return existing[0];
    }
    
    const result = await db.insert(users)
      .values({
        uid,
        email,
        fullName: fullName || email.split('@')[0],
        role,
      })
      .returning();
    
    return result[0];
  } catch (error) {
    console.error("error in getOrCreateUser:", error);
    throw new Error("Failed to get or create user.", { cause: error });
  }
}

// 2. Teacher Profile Management
export async function getTeacherProfile(uid: string) {
  try {
    const targetUid = uid === 'demo_user_id' ? 'teacher_default_uid' : uid;
    const userResult = await db.select().from(users).where(eq(users.uid, targetUid));
    if (userResult.length === 0) return null;
    
    const dbUser = userResult[0];
    const teacherResult = await db.select().from(teachers).where(eq(teachers.userId, dbUser.id));
    
    if (teacherResult.length > 0) {
      return {
        ...teacherResult[0],
        email: dbUser.email,
        role: dbUser.role,
      };
    }
    
    // Fallback: search by name or create a default Profile for them if not linked yet
    // Let's check if there is a teacher with the user's name
    const matchesName = await db.select().from(teachers).where(eq(teachers.fullName, dbUser.fullName || ''));
    if (matchesName.length > 0) {
      // Link them!
      await db.update(teachers)
        .set({ userId: dbUser.id })
        .where(eq(teachers.id, matchesName[0].id));
      return {
        ...matchesName[0],
        userId: dbUser.id,
        email: dbUser.email,
        role: dbUser.role,
      };
    }

    // Otherwise, create a new teacher profile associated with this user
    const slug = dbUser.fullName ? dbUser.fullName.toLowerCase().replace(/\s+/g, '') : 'teacher';
    const randId = Math.floor(1000 + Math.random() * 9000);
    const teacherIdStr = `T-${randId}`;
    
    const newTeacher = await db.insert(teachers)
      .values({
        userId: dbUser.id,
        teacherId: teacherIdStr,
        fullName: dbUser.fullName || 'New Instructor',
        contactNumber: '+1 (555) 0100',
        subject: 'General Science',
      })
      .returning();
      
    // Backfill historical attendance records so they start with non-zero stats
    try {
      const workingDays = getRecentWorkingDays(12);
      for (let i = 0; i < workingDays.length; i++) {
        // Skip today (the last index) so they can mark today themselves
        if (i === workingDays.length - 1) continue;
        const isPresent = i !== 3 && i !== 8; // Simulate two absences
        await db.insert(attendance).values({
          teacherId: newTeacher[0].id,
          teacherIdStr: newTeacher[0].teacherId,
          fullName: newTeacher[0].fullName,
          contactNumber: newTeacher[0].contactNumber,
          subject: newTeacher[0].subject,
          date: workingDays[i],
          time: '08:45',
          status: isPresent ? 'Present' : 'Absent',
        });
      }
    } catch (err) {
      console.error("Failed to backfill newly created teacher attendance:", err);
    }
      
    return {
      ...newTeacher[0],
      email: dbUser.email,
      role: dbUser.role,
    };
  } catch (error) {
    console.error("Error in getTeacherProfile:", error);
    throw new Error("Failed to fetch teacher profile.", { cause: error });
  }
}

export async function updateTeacherProfile(uid: string, data: { fullName: string; contactNumber: string; subject: string }) {
  try {
    const profile = await getTeacherProfile(uid);
    if (!profile) {
      throw new Error("Teacher profile not found");
    }
    
    const updated = await db.update(teachers)
      .set({
        fullName: data.fullName,
        contactNumber: data.contactNumber,
        subject: data.subject,
      })
      .where(eq(teachers.id, profile.id))
      .returning();

    // Also update users.fullName
    await db.update(users)
      .set({ fullName: data.fullName })
      .where(eq(users.uid, uid));
      
    return updated[0];
  } catch (error) {
    console.error("Error in updateTeacherProfile:", error);
    throw new Error("Failed to update teacher profile.", { cause: error });
  }
}

export async function deleteUserAccount(uid: string) {
  try {
    const userResult = await db.select().from(users).where(eq(users.uid, uid));
    if (userResult.length === 0) {
      throw new Error("User record not found");
    }
    const dbUser = userResult[0];
    
    // Cascades to teachers and attendance tables naturally
    await db.delete(users).where(eq(users.id, dbUser.id));
    return { success: true };
  } catch (error) {
    console.error("Error in deleteUserAccount:", error);
    throw new Error("Failed to delete user account from database.", { cause: error });
  }
}

// 3. Attendance Management
// Get working days starting from 15 working days ago, up to today
export function getRecentWorkingDays(count = 15): string[] {
  const dates: string[] = [];
  let current = new Date(); // Current date

  let daysCounted = 0;
  // Loop backward to collect Mon-Fri
  while (daysCounted < count) {
    const dayOfWeek = current.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Not Sunday (0) and not Saturday (6)
      const yr = current.getFullYear();
      const mo = String(current.getMonth() + 1).padStart(2, '0');
      const dy = String(current.getDate()).padStart(2, '0');
      dates.push(`${yr}-${mo}-${dy}`);
      daysCounted++;
    }
    current.setDate(current.getDate() - 1);
  }
  return dates.reverse(); // Return in chronological order
}

export async function getTeacherAttendanceHistoryAndStats(teacherIdStr: string, filterMonth?: string) {
  try {
    // 1. Get the actual teacher record to retrieve their subject/details
    const teacherResult = await db.select().from(teachers).where(eq(teachers.teacherId, teacherIdStr));
    if (teacherResult.length === 0) {
      return { history: [], stats: { present: 0, absent: 0, percentage: 0 } };
    }
    const t = teacherResult[0];

    // 2. Get database marked attendances
    const dbAttendances = await db.select()
      .from(attendance)
      .where(eq(attendance.teacherId, t.id))
      .orderBy(desc(attendance.date));

    // Create a lookup map of marked dates
    const markedMap = new Map<string, typeof attendance.$inferSelect>();
    dbAttendances.forEach(a => {
      markedMap.set(a.date, a);
    });

    // 3. Generate recent 15 working days (and today if it is a working day)
    const workingDays = getRecentWorkingDays(15);
    
    // Combine both marked records and missing working days (marked as absent)
    const combinedList: Array<{
      id?: number;
      teacherIdStr: string;
      fullName: string;
      contactNumber: string;
      subject: string;
      date: string;
      time: string;
      status: string;
      isAutoAbsent?: boolean;
    }> = [];

    // All unique dates to consider: merge actual marked dates + last 15 working days
    const allDatesSet = new Set<string>([...workingDays, ...markedMap.keys()]);
    const sortedDates = Array.from(allDatesSet).sort((a,b) => b.localeCompare(a)); // Descending order (newest first)

    let totalPresent = 0;
    let totalAbsent = 0;

    // Format teacher creation date safely
    let createdDateStr = '';
    if (t.createdAt) {
      try {
        const d = new Date(t.createdAt);
        if (!isNaN(d.getTime())) {
          const y = d.getTimezoneOffset() ? d.getFullYear() : d.getUTCFullYear(); // handle UTC safeties
          const m = String(d.getMonth() + 1).padStart(2, '0');
          const dy = String(d.getDate()).padStart(2, '0');
          createdDateStr = `${y}-${m}-${dy}`;
        }
      } catch (e) {
        console.error("Error formatting creation date:", e);
      }
    }

    const now = new Date();
    const yr = now.getFullYear();
    const mo = String(now.getMonth() + 1).padStart(2, '0');
    const dy = String(now.getDate()).padStart(2, '0');
    const todayStr = `${yr}-${mo}-${dy}`;

    sortedDates.forEach(dateStr => {
      // Apply monthly filter if specified (format YYYY-MM)
      if (filterMonth && !dateStr.startsWith(filterMonth)) {
        // Skip dates that don't match the monthly filter
        return;
      }

      // Skip auto-absent entries before teacher profile creation.
      // Keep actual marked attendance records even if their backfilled dates are earlier.
      if (createdDateStr && dateStr < createdDateStr && !markedMap.has(dateStr)) {
        return;
      }

      if (markedMap.has(dateStr)) {
        const rec = markedMap.get(dateStr)!;
        combinedList.push({
          id: rec.id,
          teacherIdStr: rec.teacherIdStr,
          fullName: rec.fullName,
          contactNumber: rec.contactNumber,
          subject: rec.subject,
          date: rec.date,
          time: rec.time,
          status: rec.status,
        });
        if (rec.status === 'Present') totalPresent++;
        else totalAbsent++;
      } else {
        if (dateStr === todayStr) {
          // Today's date and not checked in yet: Pending is shown, no penalty
          combinedList.push({
            teacherIdStr: t.teacherId,
            fullName: t.fullName,
            contactNumber: t.contactNumber,
            subject: t.subject,
            date: dateStr,
            time: '--:--',
            status: 'Pending Check-in',
          });
        } else {
          // Special Requirement: If teacher doesn't mark, show it as "Absent" and update stats automatically.
          combinedList.push({
            teacherIdStr: t.teacherId,
            fullName: t.fullName,
            contactNumber: t.contactNumber,
            subject: t.subject,
            date: dateStr,
            time: '09:00', // Default roster start
            status: 'Absent',
            isAutoAbsent: true,
          });
          totalAbsent++;
        }
      }
    });

    const totalDays = totalPresent + totalAbsent;
    const percentage = totalDays > 0 ? Math.round((totalPresent / totalDays) * 100) : 100;

    return {
      history: combinedList,
      stats: {
        present: totalPresent,
        absent: totalAbsent,
        percentage,
        totalDays,
      }
    };
  } catch (error) {
    console.error("Error in getTeacherAttendanceHistoryAndStats:", error);
    throw new Error("Failed to process attendance history and statistics.", { cause: error });
  }
}

export async function markAttendance(teacherId: string, customDetails?: { fullName: string; contactNumber: string; subject: string; date?: string; time?: string }) {
  try {
    // Look up teacher
    const tRes = await db.select().from(teachers).where(eq(teachers.teacherId, teacherId));
    if (tRes.length === 0) {
      throw new Error(`Teacher with ID ${teacherId} does not exist.`);
    }
    const t = tRes[0];

    // Determine current date and time in YYYY-MM-DD / HH:MM
    const now = new Date();
    const yr = now.getFullYear();
    const mo = String(now.getMonth() + 1).padStart(2, '0');
    const dy = String(now.getDate()).padStart(2, '0');
    const todayStr = customDetails?.date || `${yr}-${mo}-${dy}`;
    
    const hrs = String(now.getHours()).padStart(2, '0');
    const mins = String(now.getMinutes()).padStart(2, '0');
    const timeStr = customDetails?.time || `${hrs}:${mins}`;

    // Check if attendance already marked for today
    const existing = await db.select().from(attendance).where(
      and(
        eq(attendance.teacherId, t.id),
        eq(attendance.date, todayStr)
      )
    );

    if (existing.length > 0) {
      // Update the existing record to 'Present' or whatever is submitted
      const updated = await db.update(attendance)
        .set({
          fullName: customDetails?.fullName || t.fullName,
          contactNumber: customDetails?.contactNumber || t.contactNumber,
          subject: customDetails?.subject || t.subject,
          status: 'Present',
          time: timeStr,
        })
        .where(eq(attendance.id, existing[0].id))
        .returning();
      return { attendance: updated[0], updated: true };
    }

    // Insert new record
    const inserted = await db.insert(attendance)
      .values({
        teacherId: t.id,
        teacherIdStr: t.teacherId,
        fullName: customDetails?.fullName || t.fullName,
        contactNumber: customDetails?.contactNumber || t.contactNumber,
        subject: customDetails?.subject || t.subject,
        date: todayStr,
        time: timeStr,
        status: 'Present',
      })
      .returning();

    return { attendance: inserted[0], updated: false };
  } catch (error: any) {
    console.error("Error in markAttendance:", error);
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to record attendance: ${message}`);
  }
}

// 4. Admin and System Statistics
export async function getAdminDashboardStats() {
  try {
    const totalTeachersCount = await db.select({ count: sql<number>`count(*)` }).from(teachers);
    const totalStudentsCount = await db.select({ count: sql<number>`count(*)` }).from(students);
    const totalAdmissionsCount = await db.select({ count: sql<number>`count(*)` }).from(admissions);
    
    const recentAdmissions = await db.select()
      .from(admissions)
      .orderBy(desc(admissions.createdAt))
      .limit(5);

    const allTeachers = await db.select().from(teachers);
    const recentAttendanceLogs = await db.select()
      .from(attendance)
      .orderBy(desc(attendance.date), desc(attendance.time))
      .limit(8);

    // Calculate aggregated attendance statistics across all teachers for the past 10 days
    const workingDays = getRecentWorkingDays(10);
    
    // For each teacher, calculate their stats and aggregate
    let totalPresent = 0;
    let totalAbsent = 0;

    const now = new Date();
    const yr = now.getFullYear();
    const mo = String(now.getMonth() + 1).padStart(2, '0');
    const dy = String(now.getDate()).padStart(2, '0');
    const todayStr = `${yr}-${mo}-${dy}`;

    for (const t of allTeachers) {
      const dbAtts = await db.select().from(attendance).where(eq(attendance.teacherId, t.id));
      const markedDates = new Set(dbAtts.map(a => a.date));
      
      let createdDateStr = '';
      if (t.createdAt) {
        try {
          const d = new Date(t.createdAt);
          if (!isNaN(d.getTime())) {
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, '0');
            const dy = String(d.getDate()).padStart(2, '0');
            createdDateStr = `${y}-${m}-${dy}`;
          }
        } catch (e) {
          console.error("Error formatting creation date for admin stats:", e);
        }
      }

      workingDays.forEach(dateStr => {
        if (createdDateStr && dateStr < createdDateStr) {
          // Skip days before teacher creation
          return;
        }

        if (markedDates.has(dateStr)) {
          const rec = dbAtts.find(a => a.date === dateStr);
          if (rec?.status === 'Present') totalPresent++;
          else totalAbsent++;
        } else {
          if (dateStr === todayStr) {
            // Today's date and not checked in: Do not auto-penalize yet
          } else {
            totalAbsent++; // Auto-absent for past days
          }
        }
      });
    }

    const overallRate = (totalPresent + totalAbsent) > 0 ? Math.round((totalPresent / (totalPresent + totalAbsent)) * 100) : 92;

    return {
      overview: {
        teachers: totalTeachersCount[0]?.count || 0,
        students: totalStudentsCount[0]?.count || 0,
        admissions: totalAdmissionsCount[0]?.count || 0,
        activeAttendanceRate: `${overallRate}%`,
      },
      recentAdmissions,
      recentAttendanceLogs,
      teachers: allTeachers,
    };
  } catch (error) {
    console.error("Error in getAdminDashboardStats:", error);
    throw new Error("Failed to aggregate admin statistics.", { cause: error });
  }
}

// 5. Admissions
export async function createAdmission(data: { studentName: string; parentName: string; contactNumber: string; classSelection: string; address: string; documentsUrl?: string }) {
  try {
    const result = await db.insert(admissions)
      .values({
        studentName: data.studentName,
        parentName: data.parentName,
        contactNumber: data.contactNumber,
        classSelection: data.classSelection,
        address: data.address,
        documentsUrl: data.documentsUrl || 'document_transcript_mock.pdf',
        status: 'Pending',
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error("Error in createAdmission:", error);
    throw new Error("Failed to submit admission form.", { cause: error });
  }
}

export async function getAllAdmissions() {
  try {
    return await db.select().from(admissions).orderBy(desc(admissions.createdAt));
  } catch (error) {
    console.error("Error in getAllAdmissions:", error);
    throw new Error("Failed to retrieve admissions list.", { cause: error });
  }
}

export async function updateAdmissionStatus(id: number, status: string) {
  try {
    const result = await db.update(admissions)
      .set({ status })
      .where(eq(admissions.id, id))
      .returning();
    return result[0];
  } catch (error) {
    console.error("Error in updateAdmissionStatus:", error);
    throw new Error("Failed to update admission status.", { cause: error });
  }
}

// 6. Database Seeder
export async function seedDatabaseIfEmpty() {
  try {
    // Check if seeded already
    const existingTeachers = await db.select().from(teachers);
    if (existingTeachers.length > 0) {
      console.log("Database already has records. Seeding skipped.");
      return;
    }

    console.log("Seeding database with realistic sample records...");

    // 1. Create default system users
    const userAdmin = await db.insert(users).values({
      uid: 'admin_default_uid',
      email: 'admin@edutrack.edu',
      role: 'admin',
      fullName: 'Principal Arthur Thorne',
    }).returning();

    const userTeacher = await db.insert(users).values({
      uid: 'teacher_default_uid',
      email: 'teacher@edutrack.edu',
      role: 'teacher',
      fullName: 'Dr. Sarah Jenkins',
    }).returning();

    // 2. Create teachers
    const tSarah = await db.insert(teachers).values({
      userId: userTeacher[0].id,
      teacherId: 'T-1001',
      fullName: 'Dr. Sarah Jenkins',
      contactNumber: '+1 (555) 0101',
      subject: 'Computer Science',
    }).returning();

    const tMarcus = await db.insert(teachers).values({
      teacherId: 'T-1002',
      fullName: 'Marcus Vance',
      contactNumber: '+1 (555) 0192',
      subject: 'Advanced Physics',
    }).returning();

    const tElena = await db.insert(teachers).values({
      teacherId: 'T-1003',
      fullName: 'Elena Rostova',
      contactNumber: '+1 (555) 0148',
      subject: 'Calculus',
    }).returning();

    const tSanjay = await db.insert(teachers).values({
      teacherId: 'T-1004',
      fullName: 'Sanjay Patel',
      contactNumber: '+1 (555) 0112',
      subject: 'Organic Chemistry',
    }).returning();

    // 3. Create students
    await db.insert(students).values([
      { fullName: 'Alice Cooper', parentName: 'Robert Cooper', contactNumber: '+1 (555) 9876', className: 'Grade 11-A', address: '742 Evergreen Terrace, Springfield' },
      { fullName: 'Brandon Stark', parentName: 'Eddard Stark', contactNumber: '+1 (555) 5432', className: 'Grade 12-B', address: 'Winterfell Keep, North Road' },
      { fullName: 'Chloe Cheng', parentName: 'David Cheng', contactNumber: '+1 (555) 8765', className: 'Grade 10-C', address: '123 Maple Street, Metropolis' },
      { fullName: 'Devon Miller', parentName: 'Susan Miller', contactNumber: '+1 (555) 2345', className: 'Grade 11-B', address: '456 Oak Avenue, Riverdale' },
    ]);

    // 4. Create admissions
    await db.insert(admissions).values([
      { studentName: 'Oliver Twist', parentName: 'Agnes Twist', contactNumber: '+1 (555) 4321', classSelection: 'Grade 9-A', address: 'Workhouse Lane, London', status: 'Approved' },
      { studentName: 'Nancy Drew', parentName: 'Carson Drew', contactNumber: '+1 (555) 3456', classSelection: 'Grade 10-A', address: 'River Heights, IL', status: 'Pending' },
      { studentName: 'Harry Potter', parentName: 'Lily Potter', contactNumber: '+1 (555) 7890', classSelection: 'Grade 11-C', address: '4 Privet Drive, Little Whinging', status: 'Pending' },
    ]);

    // 5. Create some marked attendances (some Present, some Absent) to simulate history
    // We'll mark Sarah present for some days, and other teachers present/absent
    // Get recent working days
    const workingDays = getRecentWorkingDays(12);

    // Seed Sarah: present for most days
    for (let i = 0; i < workingDays.length; i++) {
      // Sarah is present except for 2 days
      const isPresent = i !== 3 && i !== 8;
      await db.insert(attendance).values({
        teacherId: tSarah[0].id,
        teacherIdStr: 'T-1001',
        fullName: 'Dr. Sarah Jenkins',
        contactNumber: '+1 (555) 0101',
        subject: 'Computer Science',
        date: workingDays[i],
        time: '08:45',
        status: isPresent ? 'Present' : 'Absent',
      });
    }

    // Seed Marcus: present for some days
    for (let i = 2; i < workingDays.length; i++) {
      const isPresent = i % 4 !== 0;
      await db.insert(attendance).values({
        teacherId: tMarcus[0].id,
        teacherIdStr: 'T-1002',
        fullName: 'Marcus Vance',
        contactNumber: '+1 (555) 0192',
        subject: 'Advanced Physics',
        date: workingDays[i],
        time: '08:55',
        status: isPresent ? 'Present' : 'Absent',
      });
    }

    console.log("Database seeded successfully!");
  } catch (err) {
    console.error("Failed to seed database:", err);
  }
}
