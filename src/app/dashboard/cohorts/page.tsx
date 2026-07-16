"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { Plus } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/DataTable";
import { InputField } from "@/components/InputField";
import { Modal } from "@/components/Modal";
import { SelectField } from "@/components/SelectField";
import { cohorts as seededCohorts, students } from "@/lib/demo-data";
import { formatDate, fullName } from "@/lib/format";
import type { Cohort, CohortStatus } from "@/lib/types";

type CohortForm = {
  name: string;
  startDate: string;
  endDate: string;
  status: CohortStatus;
};

const emptyForm: CohortForm = {
  name: "",
  startDate: "",
  endDate: "",
  status: "upcoming",
};

export default function CohortsPage() {
  const [rows, setRows] = useState<Cohort[]>(seededCohorts);
  const [form, setForm] = useState<CohortForm>(emptyForm);
  const [editing, setEditing] = useState<Cohort | null>(null);
  const [viewing, setViewing] = useState<Cohort | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (cohort: Cohort) => {
    setEditing(cohort);
    setForm({
      name: cohort.name,
      startDate: cohort.startDate,
      endDate: cohort.endDate ?? "",
      status: cohort.status,
    });
    setModalOpen(true);
  };

  const saveCohort = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (editing) {
      setRows((current) =>
        current.map((cohort) =>
          cohort.id === editing.id
            ? { ...cohort, ...form, endDate: form.endDate || undefined }
            : cohort,
        ),
      );
    } else {
      setRows((current) => [
        {
          id: `cohort-${Date.now()}`,
          name: form.name,
          startDate: form.startDate,
          endDate: form.endDate || undefined,
          status: form.status,
        },
        ...current,
      ]);
    }

    setModalOpen(false);
  };

  const columns: DataTableColumn<Cohort>[] = [
    {
      key: "name",
      header: "Cohort",
      render: (cohort) => <span className="font-semibold text-gray-950">{cohort.name}</span>,
      searchText: (cohort) => cohort.name,
    },
    {
      key: "start",
      header: "Start Date",
      render: (cohort) => formatDate(cohort.startDate),
      searchText: (cohort) => formatDate(cohort.startDate),
    },
    {
      key: "end",
      header: "End Date",
      render: (cohort) => formatDate(cohort.endDate),
      searchText: (cohort) => formatDate(cohort.endDate),
    },
    {
      key: "students",
      header: "Students",
      render: (cohort) => students.filter((student) => student.cohortId === cohort.id).length,
      searchText: (cohort) => String(students.filter((student) => student.cohortId === cohort.id).length),
    },
    {
      key: "status",
      header: "Status",
      render: (cohort) => <StatusBadge status={cohort.status} />,
      searchText: (cohort) => cohort.status,
    },
  ];

  const viewedStudents = viewing
    ? students.filter((student) => student.cohortId === viewing.id)
    : [];

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-950">Cohorts</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
            Create bootcamp cohorts, set their five-week windows, and inspect enrolled students.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="flex h-11 w-fit items-center gap-2 rounded-full bg-[#7C3AED] px-5 text-sm font-bold text-white shadow-md shadow-purple-200 transition hover:bg-[#6D28D9]"
        >
          <Plus className="h-4 w-4" />
          Add Cohort
        </button>
      </section>

      <DataTable
        rows={rows}
        columns={columns}
        getRowKey={(cohort) => cohort.id}
        actions={[
          { label: "View Details", onClick: setViewing },
          { label: "Edit", onClick: openEdit },
          {
            label: "Mark Completed",
            onClick: (cohort) =>
              setRows((current) =>
                current.map((item) =>
                  item.id === cohort.id
                    ? { ...item, status: item.status === "completed" ? "active" : "completed" }
                    : item,
                ),
              ),
          },
        ]}
      />

      <Modal
        open={modalOpen}
        title={editing ? "Edit Cohort" : "Add Cohort"}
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
              form="cohort-form"
              className="h-11 rounded-full bg-[#7C3AED] px-5 text-sm font-bold text-white transition hover:bg-[#6D28D9]"
            >
              Save Cohort
            </button>
          </div>
        }
      >
        <form id="cohort-form" onSubmit={saveCohort} className="grid gap-4 sm:grid-cols-2">
          <InputField
            label="Cohort name"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            required
            className="sm:col-span-2"
          />
          <InputField
            label="Start date"
            type="date"
            value={form.startDate}
            onChange={(event) => setForm({ ...form, startDate: event.target.value })}
            required
          />
          <InputField
            label="End date"
            type="date"
            value={form.endDate}
            onChange={(event) => setForm({ ...form, endDate: event.target.value })}
          />
          <SelectField
            label="Status"
            value={form.status}
            onChange={(event) => setForm({ ...form, status: event.target.value as CohortStatus })}
            options={[
              { value: "upcoming", label: "Upcoming" },
              { value: "active", label: "Active" },
              { value: "completed", label: "Completed" },
            ]}
          />
        </form>
      </Modal>

      <Modal open={Boolean(viewing)} title="Cohort Details" onClose={() => setViewing(null)}>
        {viewing ? (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-gray-500">Start</p>
                <p className="mt-2 text-sm font-semibold text-gray-950">{formatDate(viewing.startDate)}</p>
              </div>
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-gray-500">End</p>
                <p className="mt-2 text-sm font-semibold text-gray-950">{formatDate(viewing.endDate)}</p>
              </div>
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-gray-500">Status</p>
                <div className="mt-2">
                  <StatusBadge status={viewing.status} />
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wide text-gray-500">Enrolled Students</h3>
              <div className="mt-3 divide-y divide-gray-100 rounded-xl border border-gray-100">
                {viewedStudents.map((student) => (
                  <div key={student.id} className="flex items-center justify-between gap-4 px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-950">
                        {fullName(student.firstName, student.lastName)}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">{student.admissionNumber}</p>
                    </div>
                    <span className="text-xs font-bold text-gray-500">
                      {student.graduated ? "Graduated" : "Active"}
                    </span>
                  </div>
                ))}
                {!viewedStudents.length ? (
                  <p className="px-4 py-6 text-center text-sm text-gray-500">No students enrolled yet.</p>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

function StatusBadge({ status }: { status: CohortStatus }) {
  const classes = {
    active: "bg-purple-50 text-[#7C3AED]",
    completed: "bg-emerald-50 text-emerald-700",
    upcoming: "bg-amber-50 text-amber-700",
  };

  return (
    <span className={`inline-flex h-7 items-center rounded-full px-3 text-xs font-bold ${classes[status]}`}>
      {status[0].toUpperCase()}
      {status.slice(1)}
    </span>
  );
}
