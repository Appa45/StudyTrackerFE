import type { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: ReactNode;
  iconClassName?: string;
}

export default function StatCard({
  title,
  value,
  description,
  icon,
  iconClassName = "bg-indigo-50 text-indigo-600",
}: StatCardProps) {
  return (
    <div className="rounded-3xl bg-white p-3 shadow-sm ring-1 ring-blue-100 sm:p-5">

      <div className="flex flex-wrap items-start justify-between gap-2">

        <div className="min-w-0">

          <p className="text-xs font-semibold text-[#30365a] sm:text-sm">
            {title}
          </p>

          <p className="mt-2 text-2xl font-extrabold text-[#0d123d] sm:text-3xl">
            {value}
          </p>

          <p className="mt-1 hidden text-[11px] text-slate-500 sm:block">
            {description}
          </p>

        </div>

        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm sm:h-11 sm:w-11 ${iconClassName}`}
        >
          {icon}
        </div>

      </div>

    </div>
  );
}