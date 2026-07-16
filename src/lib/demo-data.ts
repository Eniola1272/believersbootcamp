import type {
  AttendanceRecord,
  AttendanceWeek,
  Cohort,
  DashboardData,
  Student,
  Team,
} from "@/lib/types";

export const teams: Team[] = [
  { id: "team-worship", name: "Worship", description: "Praise and worship team" },
  { id: "team-media", name: "Media", description: "Sound, visuals, and streaming" },
  { id: "team-ushering", name: "Ushering", description: "Hospitality and order" },
  { id: "team-technical", name: "Technical", description: "IT and production support" },
  { id: "team-follow-up", name: "Follow-Up", description: "Discipleship and care" },
  { id: "team-prayer", name: "Prayer", description: "Prayer and intercession" },
];

export const cohorts: Cohort[] = [
  {
    id: "cohort-july-2026",
    name: "July 2026 Cohort",
    startDate: "2026-07-05",
    endDate: "2026-08-02",
    status: "active",
  },
  {
    id: "cohort-may-2026",
    name: "May 2026 Cohort",
    startDate: "2026-05-03",
    endDate: "2026-05-31",
    status: "completed",
  },
  {
    id: "cohort-sept-2026",
    name: "September 2026 Cohort",
    startDate: "2026-09-06",
    endDate: "2026-10-04",
    status: "upcoming",
  },
];

export const students: Student[] = [
  {
    id: "student-001",
    admissionNumber: "BB-2026-001",
    firstName: "Amara",
    lastName: "Okafor",
    phone: "+234 801 234 5678",
    email: "amara.okafor@example.com",
    address: "Lekki Phase 1, Lagos",
    gender: "Female",
    teamId: "team-worship",
    cohortId: "cohort-july-2026",
    accountabilityScore: 8,
    testScore: 24,
    examScore: 42,
    graduated: false,
    notes: "Strong interest in worship leadership.",
    createdAt: "2026-07-05T09:00:00.000Z",
  },
  {
    id: "student-002",
    admissionNumber: "BB-2026-002",
    firstName: "Daniel",
    lastName: "Adeyemi",
    phone: "+234 802 222 1133",
    email: "daniel.adeyemi@example.com",
    address: "Yaba, Lagos",
    gender: "Male",
    teamId: "team-media",
    cohortId: "cohort-july-2026",
    accountabilityScore: 6,
    testScore: 17,
    examScore: 31,
    graduated: false,
    notes: "Available for weekend media rotation.",
    createdAt: "2026-07-05T09:15:00.000Z",
  },
  {
    id: "student-003",
    admissionNumber: "BB-2026-003",
    firstName: "Kemi",
    lastName: "Balogun",
    phone: "+234 803 987 4400",
    email: "kemi.balogun@example.com",
    address: "Surulere, Lagos",
    gender: "Female",
    teamId: "team-follow-up",
    cohortId: "cohort-july-2026",
    accountabilityScore: 9,
    testScore: 26,
    examScore: 50,
    graduated: false,
    notes: "Requested mentoring after classes.",
    createdAt: "2026-07-06T08:45:00.000Z",
  },
  {
    id: "student-004",
    admissionNumber: "BB-2026-004",
    firstName: "Tosin",
    lastName: "Eze",
    phone: "+234 805 345 9912",
    email: "tosin.eze@example.com",
    address: "Ikeja, Lagos",
    gender: "Male",
    teamId: "team-technical",
    cohortId: "cohort-may-2026",
    accountabilityScore: 10,
    testScore: 28,
    examScore: 55,
    graduated: true,
    notes: "Graduated with excellent attendance.",
    createdAt: "2026-05-03T10:20:00.000Z",
  },
  {
    id: "student-005",
    admissionNumber: "BB-2026-005",
    firstName: "Nneka",
    lastName: "Ibrahim",
    phone: "+234 806 908 7711",
    email: "nneka.ibrahim@example.com",
    address: "Ajah, Lagos",
    gender: "Female",
    teamId: "team-prayer",
    cohortId: "cohort-may-2026",
    accountabilityScore: 8,
    testScore: 20,
    examScore: 38,
    graduated: true,
    notes: "Interested in joining prayer team leadership.",
    createdAt: "2026-05-04T11:00:00.000Z",
  },
];

export const attendanceWeeks: AttendanceWeek[] = cohorts.flatMap((cohort) =>
  Array.from({ length: 5 }, (_, index) => ({
    id: `${cohort.id}-week-${index + 1}`,
    cohortId: cohort.id,
    weekNumber: index + 1,
    label: `Week ${index + 1}`,
    weekDate: addDays(cohort.startDate, index * 7),
  })),
);

export const attendanceRecords: AttendanceRecord[] = [
  ["student-001", "cohort-july-2026-week-1", true],
  ["student-001", "cohort-july-2026-week-2", true],
  ["student-001", "cohort-july-2026-week-3", false],
  ["student-002", "cohort-july-2026-week-1", true],
  ["student-002", "cohort-july-2026-week-2", false],
  ["student-002", "cohort-july-2026-week-3", true],
  ["student-003", "cohort-july-2026-week-1", true],
  ["student-003", "cohort-july-2026-week-2", true],
  ["student-004", "cohort-may-2026-week-1", true],
  ["student-004", "cohort-may-2026-week-2", true],
  ["student-004", "cohort-may-2026-week-3", true],
  ["student-004", "cohort-may-2026-week-4", true],
  ["student-004", "cohort-may-2026-week-5", true],
  ["student-005", "cohort-may-2026-week-1", true],
  ["student-005", "cohort-may-2026-week-2", true],
  ["student-005", "cohort-may-2026-week-3", false],
  ["student-005", "cohort-may-2026-week-4", true],
  ["student-005", "cohort-may-2026-week-5", true],
].map(([studentId, weekId, present]) => ({
  studentId: String(studentId),
  weekId: String(weekId),
  present: Boolean(present),
}));

export const demoData: DashboardData = {
  teams,
  cohorts,
  students,
  attendanceWeeks,
  attendanceRecords,
};

function addDays(date: string, days: number) {
  const value = new Date(`${date}T00:00:00.000Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}
