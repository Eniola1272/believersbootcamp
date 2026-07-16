"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { ConfirmModal } from "@/components/ConfirmModal";
import { InputField } from "@/components/InputField";
import { PasswordField } from "@/components/PasswordField";
import { teams as seededTeams } from "@/lib/demo-data";
import type { Team } from "@/lib/types";

export default function SettingsPage() {
  const [teams, setTeams] = useState<Team[]>(seededTeams);
  const [teamName, setTeamName] = useState("");
  const [teamDescription, setTeamDescription] = useState("");
  const [deleting, setDeleting] = useState<Team | null>(null);

  const addTeam = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!teamName.trim()) {
      return;
    }

    setTeams((current) => [
      ...current,
      {
        id: `team-${Date.now()}`,
        name: teamName.trim(),
        description: teamDescription.trim(),
      },
    ]);
    setTeamName("");
    setTeamDescription("");
  };

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-3xl font-bold tracking-tight text-gray-950">Settings</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
          Manage ministry teams, admin profile details, and account security.
        </p>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <article className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-gray-950">Teams</h2>
            <p className="mt-1 text-sm text-gray-500">Configure the church teams students can join.</p>
          </div>

          <form onSubmit={addTeam} className="mb-5 grid gap-3 lg:grid-cols-[1fr_1fr_auto]">
            <InputField
              label="Team name"
              value={teamName}
              onChange={(event) => setTeamName(event.target.value)}
              required
            />
            <InputField
              label="Description"
              value={teamDescription}
              onChange={(event) => setTeamDescription(event.target.value)}
            />
            <button
              type="submit"
              className="mt-7 flex h-12 items-center justify-center gap-2 rounded-full bg-[#7C3AED] px-5 text-sm font-bold text-white transition hover:bg-[#6D28D9]"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </form>

          <div className="divide-y divide-gray-100 rounded-2xl border border-gray-100">
            {teams.map((team) => (
              <div key={team.id} className="flex items-center justify-between gap-4 px-4 py-4">
                <div>
                  <p className="text-sm font-semibold text-gray-950">{team.name}</p>
                  <p className="mt-1 text-sm text-gray-500">{team.description || "No description"}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleting(team)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                  aria-label={`Delete ${team.name}`}
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </article>

        <div className="space-y-6">
          <article className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-950">Admin Profile</h2>
            <form className="mt-5 space-y-4">
              <InputField label="Full name" defaultValue="Believers Bootcamp Admin" />
              <InputField label="Email address" type="email" defaultValue="admin@believersbootcamp.local" />
              <button
                type="button"
                className="flex h-11 items-center gap-2 rounded-full bg-[#7C3AED] px-5 text-sm font-bold text-white transition hover:bg-[#6D28D9]"
              >
                <Save className="h-4 w-4" />
                Save Profile
              </button>
            </form>
          </article>

          <article className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-950">Change Password</h2>
            <form className="mt-5 space-y-4">
              <PasswordField label="Current password" />
              <PasswordField label="New password" />
              <PasswordField label="Confirm new password" />
              <button
                type="button"
                className="flex h-11 items-center gap-2 rounded-full bg-gray-950 px-5 text-sm font-bold text-white transition hover:bg-gray-800"
              >
                Update Password
              </button>
            </form>
          </article>
        </div>
      </section>

      <ConfirmModal
        open={Boolean(deleting)}
        title="Delete team?"
        message={deleting ? `${deleting.name} will be removed from the local team list.` : ""}
        confirmLabel="Delete"
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            setTeams((current) => current.filter((team) => team.id !== deleting.id));
          }
          setDeleting(null);
        }}
      />
    </div>
  );
}
