"use client";

import { Menu, X } from "lucide-react";
import type { ReactNode } from "react";

export default function MobileMenu({ children }: { children: ReactNode }) {
  return (
    <details
      className="group md:hidden"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}
    >
      <summary aria-label="Navigation menu" className="grid size-10 cursor-pointer list-none place-items-center [&::-webkit-details-marker]:hidden">
        <Menu className="group-open:hidden" />
        <X className="hidden group-open:block" />
      </summary>
      <nav
        className="absolute inset-x-0 top-full z-10 grid rounded-2xl border border-slate-200 bg-white p-2 shadow-xl [&_a]:rounded-lg [&_a]:p-3 [&_a:hover]:bg-blue-50"
        onClick={(event) => { event.currentTarget.closest("details")?.removeAttribute("open"); }}
      >
        {children}
      </nav>
    </details>
  );
}
