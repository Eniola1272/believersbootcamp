"use client";

import { useState } from "react";
import { Download, Save } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/DataTable";
import { SelectField } from "@/components/SelectField";
import { TabBar } from "@/components/TabBar";
import {
  attendanceRecords as seededRecords,
  attendanceWeeks,
  cohorts,
  students,
} from "@/lib/demo-data";
import { formatDate, fullName } from "@/lib/format";
import type { AttendanceRecord, Student } from "@/lib/types";

export default function AttendancePage() {
  const initialCohort = cohorts.find((cohort) => cohort.status === "active")?.id ?? cohorts[0]?.id ?? "";
  const [selectedCohort, setSelectedCohort] = useState(initialCohort);
  const [selectedWeekNumber, setSelectedWeekNumber] = useState("1");
  const [records, setRecords] = useState<AttendanceRecord[]>(seededRecords);

  const cohortWeeks = attendanceWeeks.filter((week) => week.cohortId === selectedCohort);
  const currentWeek = cohortWeeks.find((week) => String(week.weekNumber) === selectedWeekNumber) ?? cohortWeeks[0];
  const cohortStudents = students.filter((student) => student.cohortId === selectedCohort);
  const presentByStudent = new Map<string, boolean>();
  records
    .filter((record) => record.weekId === currentWeek?.id)
    .forEach((record) => presentByStudent.set(record.studentId, record.present));

  const setPresent = (studentId: string, present: boolean) => {
    if (!currentWeek) {
      return;
    }

    setRecords((current) => {
      const exists = current.some(
        (record) => record.studentId === studentId && record.weekId === currentWeek.id,
      );

      if (exists) {
        return current.map((record) =>
          record.studentId === studentId && record.weekId === currentWeek.id
            ? { ...record, present }
            : record,
        );
      }

      return [...current, { studentId, weekId: currentWeek.id, present }];
    });
  };

  const columns: DataTableColumn<Student>[] = [
    {
      key: "student",
      header: "Student",
      render: (student) => (
        <span>
          <span className="block font-semibold text-gray-950">
            {fullName(student.firstName, student.lastName)}
          </span>
          <span className="block text-xs text-gray-500">{student.admissionNumber}</span>
        </span>
      ),
      searchText: (student) => `${student.firstName} ${student.lastName} ${student.admissionNumber}`,
    },
    ...cohortWeeks.map((week) => ({
      key: week.id,
      header: `Week ${week.weekNumber}`,
      render: (student: Student) => {
        const record = records.find(
          (item) => item.studentId === student.id && item.weekId === week.id,
        );
        return (
          <span
            className={`inline-flex h-7 min-w-10 items-center justify-center rounded-full px-3 text-xs font-bold ${
              record?.present
                ? "bg-emerald-50 text-emerald-700"
                : record
                  ? "bg-red-50 text-red-700"
                  : "bg-gray-100 text-gray-500"
            }`}
          >
            {record ? (record.present ? "Present" : "Absent") : "-"}
          </span>
        );
      },
      searchText: () => "",
    })),
    {
      key: "total",
      header: "Total",
      render: (student) => {
        const total = cohortWeeks.filter((week) =>
          records.some(
            (record) => record.studentId === student.id && record.weekId === week.id && record.present,
          ),
        ).length;
        return <span className="font-semibold text-gray-950">{total}/5</span>;
      },
      searchText: () => "",
    },
  ];

  const exportCsv = () => {
    const header = ["Admission No", "Name", ...cohortWeeks.map((week) => week.label), "Total Present"];
    const body = cohortStudents.map((student) => {
      const values = cohortWeeks.map((week) => {
        const record = records.find(
          (item) => item.studentId === student.id && item.weekId === week.id,
        );
        return record ? (record.present ? "Present" : "Absent") : "";
      });
      const total = values.filter((value) => value === "Present").length;
      return [student.admissionNumber, fullName(student.firstName, student.lastName), ...values, total];
    });
    const csv = [header, ...body]
      .map((line) => line.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "believers-bootcamp-attendance.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-950">Attendance</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
            Mark weekly attendance for each cohort and review five-week completion at a glance.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="flex h-11 w-fit items-center gap-2 rounded-full border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </section>

      <section className="grid gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm lg:grid-cols-[320px_1fr]">
        <SelectField
          label="Cohort"
          value={selectedCohort}
          onChange={(event) => {
            setSelectedCohort(event.target.value);
            setSelectedWeekNumber("1");
          }}
          options={cohorts.map((cohort) => ({ value: cohort.id, label: cohort.name }))}
        />
        <div>
          <span className="mb-2 block text-sm font-medium text-gray-700">Week</span>
          <TabBar
            value={selectedWeekNumber}
            onChange={setSelectedWeekNumber}
            tabs={cohortWeeks.map((week) => ({
              value: String(week.weekNumber),
              label: `${week.label} · ${formatDate(week.weekDate)}`,
            }))}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-950">Mark Attendance</h2>
            <p className="mt-1 text-sm text-gray-500">
              {currentWeek ? `${currentWeek.label} · ${formatDate(currentWeek.weekDate)}` : "No week selected"}
            </p>
          </div>
          <div className="flex h-10 items-center gap-2 rounded-full bg-[#F3F0FF] px-4 text-sm font-bold text-[#7C3AED]">
            <Save className="h-4 w-4" />
            Auto-saved locally
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {cohortStudents.map((student) => {
            const present = presentByStudent.get(student.id) ?? false;

            return (
              <label
                key={student.id}
                className="flex min-h-20 items-center justify-between gap-4 rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 transition hover:border-purple-100 hover:bg-[#F8F7FF]"
              >
                <span>
                  <span className="block text-sm font-semibold text-gray-950">
                    {fullName(student.firstName, student.lastName)}
                  </span>
                  <span className="mt-1 block text-xs font-medium text-gray-500">
                    {student.admissionNumber}
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={present}
                  onChange={(event) => setPresent(student.id, event.target.checked)}
                  className="h-5 w-5 rounded border-gray-300 accent-[#7C3AED]"
                />
              </label>
            );
          })}
          {!cohortStudents.length ? (
            <p className="text-sm text-gray-500">No students have been assigned to this cohort yet.</p>
          ) : null}
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-950">Attendance Summary</h2>
          <p className="mt-1 text-sm text-gray-500">Five-week attendance matrix for the selected cohort.</p>
        </div>
        <DataTable
          rows={cohortStudents}
          columns={columns}
          getRowKey={(student) => student.id}
          emptyTitle="No students in cohort"
          emptyMessage="Assign students to this cohort before marking attendance."
        />
      </section>
    </div>
  );
}
