"use client";

import { useMemo, useState } from "react";
import { Inbox, MoreVertical, Search } from "lucide-react";

export type DataTableColumn<T> = {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  searchText?: (row: T) => string;
};

export type DataTableAction<T> = {
  label: string;
  onClick: (row: T) => void;
  danger?: boolean;
};

type DataTableProps<T> = {
  rows: T[];
  columns: DataTableColumn<T>[];
  actions?: DataTableAction<T>[];
  getRowKey: (row: T) => string;
  emptyTitle?: string;
  emptyMessage?: string;
  pageSize?: number;
};

export function DataTable<T>({
  rows,
  columns,
  actions = [],
  getRowKey,
  emptyTitle = "No records found",
  emptyMessage = "Try adjusting your search or add a new record.",
  pageSize = 8,
}: DataTableProps<T>) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const filteredRows = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    if (!normalized) {
      return rows;
    }

    return rows.filter((row) =>
      columns.some((column) => {
        const value = column.searchText?.(row);
        return value?.toLowerCase().includes(normalized);
      }),
    );
  }, [columns, query, rows]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visibleRows = filteredRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <section className="rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:max-w-sm">
          <span className="sr-only">Search table</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Search records"
            className="h-11 w-full rounded-full border border-gray-200 bg-gray-50 pl-11 pr-4 text-sm text-gray-950 outline-none transition focus:border-[#7C3AED] focus:bg-white focus:ring-4 focus:ring-[#7C3AED]/10"
          />
        </label>
        <p className="text-sm font-medium text-gray-500">
          {filteredRows.length} {filteredRows.length === 1 ? "record" : "records"}
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/70 text-left">
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500"
                >
                  {column.header}
                </th>
              ))}
              {actions.length ? (
                <th className="w-16 px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Actions
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => {
              const key = getRowKey(row);

              return (
                <tr key={key} className="border-b border-gray-100 transition hover:bg-[#F8F7FF]">
                  {columns.map((column) => (
                    <td key={column.key} className="px-4 py-4 text-sm text-gray-700">
                      {column.render(row)}
                    </td>
                  ))}
                  {actions.length ? (
                    <td className="relative px-4 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setOpenMenu(openMenu === key ? null : key)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full text-gray-500 transition hover:bg-white hover:text-gray-950"
                        aria-label="Open actions"
                        title="Actions"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                      {openMenu === key ? (
                        <div className="absolute right-4 top-12 z-10 w-44 overflow-hidden rounded-xl border border-gray-100 bg-white py-1 text-left shadow-xl">
                          {actions.map((action) => (
                            <button
                              key={action.label}
                              type="button"
                              onClick={() => {
                                action.onClick(row);
                                setOpenMenu(null);
                              }}
                              className={`block w-full px-4 py-2.5 text-left text-sm font-medium transition hover:bg-gray-50 ${
                                action.danger ? "text-red-600" : "text-gray-700"
                              }`}
                            >
                              {action.label}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </td>
                  ) : null}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {!visibleRows.length ? (
        <div className="flex flex-col items-center px-6 py-14 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400">
            <Inbox className="h-7 w-7" />
          </div>
          <h3 className="text-base font-semibold text-gray-950">{emptyTitle}</h3>
          <p className="mt-2 max-w-sm text-sm text-gray-500">{emptyMessage}</p>
        </div>
      ) : null}

      <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3">
        <button
          type="button"
          onClick={() => setPage((value) => Math.max(1, value - 1))}
          disabled={currentPage === 1}
          className="h-9 rounded-full border border-gray-200 px-4 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>
        <p className="text-sm font-medium text-gray-500">
          Page {currentPage} of {totalPages}
        </p>
        <button
          type="button"
          onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
          disabled={currentPage === totalPages}
          className="h-9 rounded-full border border-gray-200 px-4 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </section>
  );
}
