"use client";

import {
  CalendarCheck,
  GraduationCap,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { StatCard } from "@/components/StatCard";
import { getAssessmentTotal, isEligibleToGraduate } from "@/lib/assessment";
import { demoData } from "@/lib/demo-data";
import { formatDate, fullName } from "@/lib/format";

const chartData = Array.from({ length: 5 }, (_, index) => {
  const weekNumber = index + 1;
  const weeks = demoData.attendanceWeeks.filter((week) => week.weekNumber === weekNumber);
  const records = demoData.attendanceRecords.filter((record) =>
    weeks.some((week) => week.id === record.weekId),
  );
  const present = records.filter((record) => record.present).length;
  const percentage = records.length ? Math.round((present / records.length) * 100) : 0;

  return {
    week: `W${weekNumber}`,
    attendance: percentage,
  };
});

export default function DashboardPage() {
  const activeCohorts = demoData.cohorts.filter((cohort) => cohort.status === "active").length;
  const graduated = demoData.students.filter((student) => student.graduated).length;
  const eligible = demoData.students.filter((student) => isEligibleToGraduate(student)).length;
  const assessmentAverage = demoData.students.length
    ? Math.round(
        demoData.students.reduce((total, student) => total + getAssessmentTotal(student), 0) /
          demoData.students.length,
      )
    : 0;
  const presentCount = demoData.attendanceRecords.filter((record) => record.present).length;
  const attendanceAverage = demoData.attendanceRecords.length
    ? Math.round((presentCount / demoData.attendanceRecords.length) * 100)
    : 0;

  const recentStudents = [...demoData.students]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 4);

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-[#7C3AED]">Welcome back</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-950">
            Believers Bootcamp Admin
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
            Manage student records, track attendance across the five-week bootcamp, and keep cohorts moving cleanly.
          </p>
        </div>
        <div className="rounded-full border border-purple-100 bg-white px-4 py-2 text-sm font-semibold text-gray-600 shadow-sm">
          Active cohort: July 2026
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Students"
          value={demoData.students.length}
          subLabel="Across all cohorts"
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Active Cohorts"
          value={activeCohorts}
          subLabel="Currently running"
          icon={<GraduationCap className="h-5 w-5" />}
        />
        <StatCard
          label="Avg. Attendance"
          value={`${attendanceAverage}%`}
          subLabel="Recorded weeks"
          icon={<CalendarCheck className="h-5 w-5" />}
        />
        <StatCard
          label="Eligible / Graduated"
          value={`${eligible} / ${graduated}`}
          subLabel={`Avg. score ${assessmentAverage}%`}
          icon={<TrendingUp className="h-5 w-5" />}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <article className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-950">Attendance Trend</h2>
            <p className="mt-1 text-sm text-gray-500">Weekly attendance percentage across recorded cohorts.</p>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ left: 0, right: 18, top: 10, bottom: 0 }}>
                <CartesianGrid stroke="#EEF0F6" vertical={false} />
                <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fill: "#6B7280", fontSize: 12 }} />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#6B7280", fontSize: 12 }}
                  width={34}
                  domain={[0, 100]}
                />
                <Tooltip
                  cursor={{ stroke: "#DDD6FE" }}
                  contentStyle={{
                    border: "1px solid #E5E7EB",
                    borderRadius: 16,
                    boxShadow: "0 12px 30px rgba(15,23,42,0.12)",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="attendance"
                  stroke="#7C3AED"
                  strokeWidth={3}
                  dot={{ r: 5, fill: "#7C3AED", strokeWidth: 2, stroke: "#FFFFFF" }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-950">Recent Activity</h2>
          <div className="mt-5 space-y-4">
            {recentStudents.map((student) => (
              <div key={student.id} className="flex gap-3">
                <div className="mt-1 h-2.5 w-2.5 rounded-full bg-[#7C3AED]" />
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    {fullName(student.firstName, student.lastName)} enrolled
                  </p>
                  <p className="mt-1 text-xs font-medium text-gray-500">
                    {student.admissionNumber} · {formatDate(student.createdAt.slice(0, 10))}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
