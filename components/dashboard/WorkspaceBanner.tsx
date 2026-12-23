import type { ReactNode } from "react";

interface WorkspaceBannerProps {
  title: string;
  description: string;
  eyebrow?: string;
  children?: ReactNode;
}

export default function WorkspaceBanner({
  title, description, eyebrow, children,
}: WorkspaceBannerProps) {
  return (
    <header className="grid min-w-0 grid-cols-1 overflow-hidden rounded-[1.75rem] bg-linear-to-br from-[#eff5ff] to-[#dfeaff] p-2.5 text-[#0d123d] shadow-[0_8px_32px_#24387012] ring-1 ring-blue-100 sm:grid-cols-[1fr_32%] sm:p-3">
      <div className="min-w-0 px-3 py-4 sm:px-5 lg:px-6">
        {eyebrow && <p className="mb-1.5 text-sm font-semibold text-[#241dce]">{eyebrow}</p>}
        <h1 className="text-2xl font-extrabold tracking-tight [overflow-wrap:anywhere] sm:text-3xl xl:text-4xl">
          {title}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#30365a] sm:text-base">{description}</p>
        {children && <div className="mt-4">{children}</div>}
      </div>
      <div
        aria-hidden="true"
        className="h-24 rounded-[1.2rem] bg-[#0a032a] bg-[url('/study-room.webp')] bg-cover bg-[center_55%] sm:h-auto"
      />
    </header>
  );
}
