"use client";

export type TabItem = {
  value: string;
  label: string;
};

type TabBarProps = {
  tabs: TabItem[];
  value: string;
  onChange: (value: string) => void;
};

export function TabBar({ tabs, value, onChange }: TabBarProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {tabs.map((tab) => {
        const active = tab.value === value;

        return (
          <button
            key={tab.value}
            type="button"
            onClick={() => onChange(tab.value)}
            className={`h-10 rounded-full px-4 text-sm font-semibold transition ${
              active
                ? "bg-[#7C3AED] text-white shadow-md shadow-purple-200"
                : "border border-gray-200 bg-white text-gray-600 hover:border-[#7C3AED]/30 hover:text-[#7C3AED]"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
