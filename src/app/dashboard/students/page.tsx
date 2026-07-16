"use client";

import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import { Download, Plus, Upload } from "lucide-react";
import { ConfirmModal } from "@/components/ConfirmModal";
import { DataTable, type DataTableColumn } from "@/components/DataTable";
import { InputField } from "@/components/InputField";
import { Modal } from "@/components/Modal";
import { SelectField } from "@/components/SelectField";
import { TabBar } from "@/components/TabBar";
import {
  ASSESSMENT_WEIGHTS,
  PASS_MARK,
  clampScore,
  getAssessmentTotal,
  isEligibleToGraduate,
} from "@/lib/assessment";
import { cohorts, students as seededStudents, teams } from "@/lib/demo-data";
import { fullName, initials } from "@/lib/format";
import type { Student } from "@/lib/types";

type StudentForm = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  address: string;
  gender: "" | "Male" | "Female";
  teamId: string;
  cohortId: string;
  accountabilityScore: string;
  testScore: string;
  examScore: string;
  notes: string;
};

const emptyForm: StudentForm = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  address: "",
  gender: "",
  teamId: "",
  cohortId: "",
  accountabilityScore: "0",
  testScore: "0",
  examScore: "0",
  notes: "",
};

export default function StudentsPage() {
  const [rows, setRows] = useState<Student[]>(seededStudents);
  const [tab, setTab] = useState("all");
  const [form, setForm] = useState<StudentForm>(emptyForm);
  const [editing, setEditing] = useState<Student | null>(null);
  const [viewing, setViewing] = useState<Student | null>(null);
  const [deleting, setDeleting] = useState<Student | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  const filteredRows = useMemo(() => {
    if (tab === "active") {
      return rows.filter((student) => !student.graduated);
    }

    if (tab === "graduated") {
      return rows.filter((student) => student.graduated);
    }

    if (tab === "eligible") {
      return rows.filter((student) => !student.graduated && isEligibleToGraduate(student));
    }

    return rows;
  }, [rows, tab]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (student: Student) => {
    setEditing(student);
    setForm({
      firstName: student.firstName,
      lastName: student.lastName,
      phone: student.phone ?? "",
      email: student.email ?? "",
      address: student.address ?? "",
      gender: student.gender ?? "",
      teamId: student.teamId ?? "",
      cohortId: student.cohortId ?? "",
      accountabilityScore: String(student.accountabilityScore ?? 0),
      testScore: String(student.testScore ?? 0),
      examScore: String(student.examScore ?? 0),
      notes: student.notes ?? "",
    });
    setModalOpen(true);
  };

  const saveStudent = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const accountabilityScore = clampScore(
      Number(form.accountabilityScore),
      ASSESSMENT_WEIGHTS.accountability,
    );
    const testScore = clampScore(Number(form.testScore), ASSESSMENT_WEIGHTS.test);
    const examScore = clampScore(Number(form.examScore), ASSESSMENT_WEIGHTS.exam);

    if (editing) {
      setRows((current) =>
        current.map((student) =>
          student.id === editing.id
            ? {
                ...student,
                firstName: form.firstName,
                lastName: form.lastName,
                phone: form.phone,
                email: form.email,
                address: form.address,
                gender: form.gender || undefined,
                teamId: form.teamId || undefined,
                cohortId: form.cohortId || undefined,
                accountabilityScore,
                testScore,
                examScore,
                graduated:
                  student.graduated &&
                  isEligibleToGraduate({ accountabilityScore, testScore, examScore }),
                notes: form.notes,
              }
            : student,
        ),
      );
    } else {
      const admissionNumber = `BB-2026-${String(rows.length + 1).padStart(3, "0")}`;
      setRows((current) => [
        {
          id: `student-${Date.now()}`,
          admissionNumber,
          firstName: form.firstName,
          lastName: form.lastName,
          phone: form.phone,
          email: form.email,
          address: form.address,
          gender: form.gender || undefined,
          teamId: form.teamId || undefined,
          cohortId: form.cohortId || undefined,
          accountabilityScore,
          testScore,
          examScore,
          graduated: false,
          notes: form.notes,
          createdAt: new Date().toISOString(),
        },
        ...current,
      ]);
    }

    setModalOpen(false);
  };

  const exportCsv = () => {
    const header = [
      "Admission No",
      "First Name",
      "Last Name",
      "Phone",
      "Email",
      "Cohort",
      "Team",
      "Accountability /10",
      "Test /30",
      "Exam /60",
      "Total /100",
      "Eligible",
      "Graduated",
    ];
    const body = rows.map((student) => [
      student.admissionNumber,
      student.firstName,
      student.lastName,
      student.phone ?? "",
      student.email ?? "",
      cohortName(student.cohortId),
      teamName(student.teamId),
      student.accountabilityScore,
      student.testScore,
      student.examScore,
      getAssessmentTotal(student),
      isEligibleToGraduate(student) ? "Yes" : "No",
      student.graduated ? "Yes" : "No",
    ]);
    const csv = [header, ...body]
      .map((line) => line.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
      .join("\n");

    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "believers-bootcamp-students.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns: DataTableColumn<Student>[] = [
    {
      key: "admission",
      header: "Admission No",
      render: (student) => <span className="font-semibold text-gray-950">{student.admissionNumber}</span>,
      searchText: (student) => student.admissionNumber,
    },
    {
      key: "name",
      header: "Name",
      render: (student) => (
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F3F0FF] text-xs font-bold text-[#7C3AED]">
            {initials(student.firstName, student.lastName)}
          </span>
          <span>
            <span className="block font-semibold text-gray-950">
              {fullName(student.firstName, student.lastName)}
            </span>
            <span className="block text-xs text-gray-500">{student.email || "No email"}</span>
          </span>
        </div>
      ),
      searchText: (student) => `${student.firstName} ${student.lastName} ${student.email ?? ""}`,
    },
    {
      key: "phone",
      header: "Phone",
      render: (student) => student.phone || "Not set",
      searchText: (student) => student.phone ?? "",
    },
    {
      key: "cohort",
      header: "Cohort",
      render: (student) => cohortName(student.cohortId),
      searchText: (student) => cohortName(student.cohortId),
    },
    {
      key: "team",
      header: "Team",
      render: (student) => teamName(student.teamId),
      searchText: (student) => teamName(student.teamId),
    },
    {
      key: "assessment",
      header: "Assessment",
      render: (student) => {
        const total = getAssessmentTotal(student);
        const eligible = isEligibleToGraduate(student);

        return (
          <span>
            <span className="block font-semibold text-gray-950">{total}/100</span>
            <span className={`block text-xs font-bold ${eligible ? "text-emerald-600" : "text-red-600"}`}>
              {eligible ? "Pass mark met" : `${PASS_MARK - total} pts short`}
            </span>
          </span>
        );
      },
      searchText: (student) => String(getAssessmentTotal(student)),
    },
    {
      key: "status",
      header: "Graduation",
      render: (student) => (
        <GraduationBadge student={student} />
      ),
      searchText: (student) =>
        student.graduated
          ? "Graduated"
          : isEligibleToGraduate(student)
            ? "Eligible"
            : "Not Eligible",
    },
  ];

  const eligibleCount = rows.filter((student) => !student.graduated && isEligibleToGraduate(student)).length;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-950">Students</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
            Add students, track continuous assessment, and graduate only students who meet the {PASS_MARK}% pass mark.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="flex h-11 items-center gap-2 rounded-full border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            <Upload className="h-4 w-4" />
            CSV Import
          </button>
          <button
            type="button"
            onClick={exportCsv}
            className="flex h-11 items-center gap-2 rounded-full border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="flex h-11 items-center gap-2 rounded-full bg-[#7C3AED] px-5 text-sm font-bold text-white shadow-md shadow-purple-200 transition hover:bg-[#6D28D9]"
          >
            <Plus className="h-4 w-4" />
            Add Student
          </button>
        </div>
      </section>

      <TabBar
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "all", label: "All Students" },
          { value: "active", label: "Active" },
          { value: "eligible", label: `Eligible (${eligibleCount})` },
          { value: "graduated", label: "Graduated" },
        ]}
      />

      <DataTable
        rows={filteredRows}
        columns={columns}
        getRowKey={(student) => student.id}
        actions={[
          { label: "View Details", onClick: setViewing },
          { label: "Edit", onClick: openEdit },
          {
            label: "Mark Graduated",
            onClick: (student) =>
              setRows((current) =>
                current.map((item) =>
                  item.id === student.id && (item.graduated || isEligibleToGraduate(item))
                    ? { ...item, graduated: !item.graduated }
                    : item,
                ),
              ),
          },
          { label: "Delete", onClick: setDeleting, danger: true },
        ]}
      />

      <Modal
        open={modalOpen}
        title={editing ? "Edit Student" : "Add Student"}
        onClose={() => setModalOpen(false)}
        footer={
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-11 rounded-full border border-gray-200 px-5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="student-form"
              className="h-11 rounded-full bg-[#7C3AED] px-5 text-sm font-bold text-white transition hover:bg-[#6D28D9]"
            >
              Save Student
            </button>
          </div>
        }
      >
        <form id="student-form" onSubmit={saveStudent} className="grid gap-4 sm:grid-cols-2">
          <InputField
            label="First name"
            value={form.firstName}
            onChange={(event) => setForm({ ...form, firstName: event.target.value })}
            required
          />
          <InputField
            label="Last name"
            value={form.lastName}
            onChange={(event) => setForm({ ...form, lastName: event.target.value })}
            required
          />
          <InputField
            label="Phone"
            value={form.phone}
            onChange={(event) => setForm({ ...form, phone: event.target.value })}
          />
          <InputField
            label="Email"
            type="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
          />
          <SelectField
            label="Gender"
            value={form.gender}
            onChange={(event) => setForm({ ...form, gender: event.target.value as StudentForm["gender"] })}
            options={[
              { value: "", label: "Select gender" },
              { value: "Female", label: "Female" },
              { value: "Male", label: "Male" },
            ]}
          />
          <SelectField
            label="Team"
            value={form.teamId}
            onChange={(event) => setForm({ ...form, teamId: event.target.value })}
            options={[
              { value: "", label: "Select team" },
              ...teams.map((team) => ({ value: team.id, label: team.name })),
            ]}
          />
          <SelectField
            label="Cohort"
            value={form.cohortId}
            onChange={(event) => setForm({ ...form, cohortId: event.target.value })}
            options={[
              { value: "", label: "Select cohort" },
              ...cohorts.map((cohort) => ({ value: cohort.id, label: cohort.name })),
            ]}
          />
          <InputField
            label="Address"
            value={form.address}
            onChange={(event) => setForm({ ...form, address: event.target.value })}
          />
          <div className="sm:col-span-2">
            <div className="mb-3 rounded-2xl bg-[#F8F7FF] px-4 py-3">
              <h3 className="text-sm font-bold text-gray-950">Continuous Assessment</h3>
              <p className="mt-1 text-xs font-medium leading-5 text-gray-500">
                Daily prayer and Bible study accountability is {ASSESSMENT_WEIGHTS.accountability}%, test is{" "}
                {ASSESSMENT_WEIGHTS.test}%, exam is {ASSESSMENT_WEIGHTS.exam}%. Pass mark is {PASS_MARK}%.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <InputField
                label={`Accountability /${ASSESSMENT_WEIGHTS.accountability}`}
                type="number"
                min={0}
                max={ASSESSMENT_WEIGHTS.accountability}
                step="0.1"
                value={form.accountabilityScore}
                onChange={(event) =>
                  setForm({ ...form, accountabilityScore: event.target.value })
                }
              />
              <InputField
                label={`Test /${ASSESSMENT_WEIGHTS.test}`}
                type="number"
                min={0}
                max={ASSESSMENT_WEIGHTS.test}
                step="0.1"
                value={form.testScore}
                onChange={(event) => setForm({ ...form, testScore: event.target.value })}
              />
              <InputField
                label={`Exam /${ASSESSMENT_WEIGHTS.exam}`}
                type="number"
                min={0}
                max={ASSESSMENT_WEIGHTS.exam}
                step="0.1"
                value={form.examScore}
                onChange={(event) => setForm({ ...form, examScore: event.target.value })}
              />
            </div>
          </div>
          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-gray-700">Notes</span>
            <textarea
              value={form.notes}
              onChange={(event) => setForm({ ...form, notes: event.target.value })}
              rows={4}
              className="w-full rounded-xl border border-transparent bg-[#F3F4F6] px-4 py-3 text-sm text-gray-950 outline-none transition focus:border-[#7C3AED] focus:bg-white focus:ring-4 focus:ring-[#7C3AED]/10"
            />
          </label>
        </form>
      </Modal>

      <Modal open={Boolean(viewing)} title="Student Details" onClose={() => setViewing(null)}>
        {viewing ? (
          <dl className="grid gap-4 sm:grid-cols-2">
            {[
              ["Admission No", viewing.admissionNumber],
              ["Name", fullName(viewing.firstName, viewing.lastName)],
              ["Phone", viewing.phone || "Not set"],
              ["Email", viewing.email || "Not set"],
              ["Cohort", cohortName(viewing.cohortId)],
              ["Team", teamName(viewing.teamId)],
              ["Accountability", `${viewing.accountabilityScore}/${ASSESSMENT_WEIGHTS.accountability}`],
              ["Test", `${viewing.testScore}/${ASSESSMENT_WEIGHTS.test}`],
              ["Exam", `${viewing.examScore}/${ASSESSMENT_WEIGHTS.exam}`],
              ["Assessment Total", `${getAssessmentTotal(viewing)}/100`],
              [
                "Eligibility",
                isEligibleToGraduate(viewing) ? `Eligible to graduate` : `Below ${PASS_MARK}% pass mark`,
              ],
              ["Address", viewing.address || "Not set"],
              ["Status", viewing.graduated ? "Graduated" : "Not graduated"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-gray-50 p-4">
                <dt className="text-xs font-bold uppercase tracking-wide text-gray-500">{label}</dt>
                <dd className="mt-2 text-sm font-semibold text-gray-950">{value}</dd>
              </div>
            ))}
            <div className="rounded-xl bg-gray-50 p-4 sm:col-span-2">
              <dt className="text-xs font-bold uppercase tracking-wide text-gray-500">Notes</dt>
              <dd className="mt-2 text-sm leading-6 text-gray-700">{viewing.notes || "No notes yet."}</dd>
            </div>
          </dl>
        ) : null}
      </Modal>

      <Modal open={importOpen} title="CSV Import" onClose={() => setImportOpen(false)}>
        <div className="rounded-2xl border border-dashed border-purple-200 bg-[#F8F7FF] p-6 text-center">
          <Upload className="mx-auto h-8 w-8 text-[#7C3AED]" />
          <h3 className="mt-3 text-base font-semibold text-gray-950">Bulk import ready</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-600">
            The UI is prepared for CSV upload. Wire this to Supabase storage or a server action when final import rules are confirmed.
          </p>
        </div>
      </Modal>

      <ConfirmModal
        open={Boolean(deleting)}
        title="Delete student?"
        message={
          deleting
            ? `${fullName(deleting.firstName, deleting.lastName)} will be removed from this local admin list.`
            : ""
        }
        confirmLabel="Delete"
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            setRows((current) => current.filter((student) => student.id !== deleting.id));
          }
          setDeleting(null);
        }}
      />
    </div>
  );
}

function teamName(teamId?: string) {
  return teams.find((team) => team.id === teamId)?.name ?? "Unassigned";
}

function GraduationBadge({ student }: { student: Student }) {
  if (student.graduated) {
    return (
      <span className="inline-flex h-7 items-center rounded-full bg-emerald-50 px-3 text-xs font-bold text-emerald-700">
        Graduated
      </span>
    );
  }

  if (isEligibleToGraduate(student)) {
    return (
      <span className="inline-flex h-7 items-center rounded-full bg-purple-50 px-3 text-xs font-bold text-[#7C3AED]">
        Eligible
      </span>
    );
  }

  return (
    <span className="inline-flex h-7 items-center rounded-full bg-red-50 px-3 text-xs font-bold text-red-700">
      Not Eligible
    </span>
  );
}

function cohortName(cohortId?: string) {
  return cohorts.find((cohort) => cohort.id === cohortId)?.name ?? "Unassigned";
}
