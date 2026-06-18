import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

// 1. Users Table (Linked via Firebase UID)
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull().unique(),
  role: text('role').notNull().default('teacher'), // 'teacher' | 'admin'
  fullName: text('full_name'),
  password: text('password'),
  createdAt: timestamp('created_at').defaultNow(),
});

// relations
export const usersRelations = relations(users, ({ one, many }) => ({
  teacherProfile: one(teachers, {
    fields: [users.id],
    references: [teachers.userId],
  }),
}));

// 2. Teachers Table
export const teachers = pgTable('teachers', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
  teacherId: text('teacher_id').notNull().unique(), // e.g. "T-1001"
  fullName: text('full_name').notNull(),
  contactNumber: text('contact_number').notNull(),
  subject: text('subject').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// relations
export const teachersRelations = relations(teachers, ({ one, many }) => ({
  userInTable: one(users, {
    fields: [teachers.userId],
    references: [users.id],
  }),
  attendances: many(attendance),
}));

// 3. Students Table
export const students = pgTable('students', {
  id: serial('id').primaryKey(),
  fullName: text('full_name').notNull(),
  parentName: text('parent_name').notNull(),
  contactNumber: text('contact_number').notNull(),
  className: text('class_name').notNull(),
  address: text('address').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// 4. Attendance Table
export const attendance = pgTable('attendance', {
  id: serial('id').primaryKey(),
  teacherId: integer('teacher_id').references(() => teachers.id, { onDelete: 'cascade' }),
  teacherIdStr: text('teacher_id_str').notNull(), // text ID like "T-1001"
  fullName: text('full_name').notNull(),
  contactNumber: text('contact_number').notNull(),
  subject: text('subject').notNull(),
  date: text('date').notNull(), // Expected format: YYYY-MM-DD
  time: text('time').notNull(), // Expected format: HH:MM
  status: text('status').notNull().default('Present'), // 'Present' | 'Absent'
  createdAt: timestamp('created_at').defaultNow(),
});

// relations
export const attendanceRelations = relations(attendance, ({ one }) => ({
  teacher: one(teachers, {
    fields: [attendance.teacherId],
    references: [teachers.id],
  }),
}));

// 5. Admissions Table
export const admissions = pgTable('admissions', {
  id: serial('id').primaryKey(),
  studentName: text('student_name').notNull(),
  parentName: text('parent_name').notNull(),
  contactNumber: text('contact_number').notNull(),
  classSelection: text('class_selection').notNull(),
  address: text('address').notNull(),
  documentsUrl: text('documents_url'), // File names or mock links
  status: text('status').notNull().default('Pending'), // 'Pending' | 'Approved' | 'Rejected'
  createdAt: timestamp('created_at').defaultNow(),
});
