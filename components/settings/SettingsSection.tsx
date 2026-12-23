import { ChevronDown, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface SettingsSectionProps {
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
  children: ReactNode;
}

export default function SettingsSection({
  title, description, icon: Icon, color, children,
}: SettingsSectionProps) {
  return (
    <details className="group rounded-3xl border border-blue-100 bg-white shadow-sm">
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-2xl p-4 hover:bg-indigo-50/60 sm:gap-4 sm:p-5 [&::-webkit-details-marker]:hidden">
        <span className={"grid size-11 shrink-0 place-items-center rounded-xl " + color}>
          <Icon size={22} aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold">{title}</span>
          <span className="block text-sm text-slate-600">{description}</span>
        </span>
        <ChevronDown aria-hidden size={18} className="shrink-0 text-[#241dce] -rotate-90 transition-transform group-open:rotate-0" />
      </summary>
      <div className="mx-4 border-t border-slate-100 py-4 sm:mx-5 sm:pl-15">{children}</div>
    </details>
  );
}
