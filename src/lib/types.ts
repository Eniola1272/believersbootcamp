export type CohortStatus = "active" | "completed" | "upcoming";

export type Team = {
  id: string;
  name: string;
  description?: string;
};

export type Cohort = {
  id: string;
  name: string;
  startDate: string;
  endDate?: string;
  status: CohortStatus;
};

export type Student = {
  id: string;
  admissionNumber: string;
  firstName: string;
  lastName: string;
  phone?: string;
  email?: string;
  address?: string;
  gender?: "Male" | "Female";
  teamId?: string;
  cohortId?: string;
  accountabilityScore: number;
  testScore: number;
  examScore: number;
  graduated: boolean;
  notes?: string;
  createdAt: string;
};

export type AttendanceWeek = {
  id: string;
  cohortId: string;
  weekNumber: number;
  label: string;
  weekDate?: string;
};

export type AttendanceRecord = {
  studentId: string;
  weekId: string;
  present: boolean;
};

export type DashboardData = {
  teams: Team[];
  cohorts: Cohort[];
  students: Student[];
  attendanceWeeks: AttendanceWeek[];
  attendanceRecords: AttendanceRecord[];
};
