import type { ReactNode } from "react";

type StatCardProps = {
  label: string;
  value: string | number;
  subLabel?: string;
  icon: ReactNode;
};

export function StatCard({ label, value, subLabel, icon }: StatCardProps) {
  return (
    <article className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-gray-500">{label}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-gray-950">{value}</p>
          {subLabel ? <p className="mt-2 text-xs font-medium text-gray-500">{subLabel}</p> : null}
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F3F0FF] text-[#7C3AED]">
          {icon}
        </div>
      </div>
    </article>
  );
}
