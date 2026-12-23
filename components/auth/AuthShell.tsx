import BookLogo from "../BookLogo";

import Link from "next/link";
import type { ReactNode } from "react";

interface AuthShellProps {
  compact?: boolean;
  title: string;
  subtitle: string;
  children: ReactNode;
  footerText: string;
  footerLinkText: string;
  footerLinkHref: string;
}

export default function AuthShell({
  compact = false,
  title,
  subtitle,
  children,
  footerText,
  footerLinkText,
  footerLinkHref,
}: AuthShellProps) {
  return (
    <main className="grid grid-cols-1 min-h-dvh place-items-center bg-[#fafbff] p-2 text-[#0d123d] sm:p-6">
      <div className="grid min-w-0 grid-cols-1 w-full max-w-md overflow-hidden rounded-[1.75rem] bg-linear-to-br from-[#eff5ff] to-[#dfeaff] shadow-[0_8px_32px_#24387018] ring-1 ring-blue-100 lg:max-w-[1140px] lg:grid-cols-2 lg:rounded-[2.5rem] lg:p-5">
        <section className={`mx-auto min-w-0 w-full [overflow-wrap:anywhere] [&_input]:min-w-0 [&_label[for]]:font-bold [&_label[for]]:text-[#10143b] lg:[&_label[for]]:text-base [&_input:not([type=checkbox])]:text-base [&_input]:placeholder:text-[#5a607c] ${compact ? "px-4 py-4 sm:px-6 lg:px-8 lg:py-2" : "px-[7%] py-7 lg:px-[10%] lg:py-8"}`}>
          <Link href="/" className="inline-flex items-center gap-2 text-xl font-extrabold tracking-tight lg:gap-3 lg:text-3xl">
            <BookLogo className="w-10 lg:w-13" />
            StudyTrack
          </Link>
          <h1 className={`leading-tight font-extrabold tracking-tight ${compact ? "mt-3 text-2xl lg:text-3xl" : "mt-6 text-[clamp(1.8rem,8vw,2.25rem)] lg:mt-10 lg:text-5xl"}`}>{title}</h1>
          <p className={`mt-1 text-[15px] text-[#30365a] ${compact ? "mb-3" : "mb-7 lg:mb-9 lg:text-xl"}`}>{subtitle}</p>
          {children}
          <p className={`border-t border-slate-300 text-center text-sm text-slate-600 ${compact ? "mt-3 pt-3" : "mt-6 pt-5"}`}>
            {footerText}{" "}
            <Link href={footerLinkHref} className="font-semibold text-indigo-700 hover:underline">{footerLinkText}</Link>
          </p>
          <Link href="/" className={`block text-center text-sm font-semibold text-blue-700 hover:underline lg:text-left ${compact ? "mt-2" : "mt-5 lg:mt-7"}`}>
            ← Back to home
          </Link>
        </section>
        <div
          aria-hidden="true"
          className="h-48 rounded-t-2xl lg:rounded-[2rem] bg-[#0a032a] bg-[url('/study-room.webp')] bg-cover bg-[center_56%] bg-no-repeat sm:h-56 lg:h-auto lg:bg-contain lg:bg-center"
        />
      </div>
    </main>
  );
}
