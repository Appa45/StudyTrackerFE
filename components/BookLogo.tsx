import { useId } from "react";

export default function BookLogo({ className }: { className: string }) {
  const gradient = useId();
  return (
    <svg aria-hidden="true" viewBox="0 0 48 34" className={className}>
      <defs>
        <linearGradient id={gradient} x2="0" y2="1">
          <stop stopColor="#60a5ff" />
          <stop offset="1" stopColor="#263cff" />
        </linearGradient>
      </defs>
      <path fill="#1829df" d="M0 5h48v24q-14-2-24 5Q14 27 0 29Z" />
      <path fill={`url(#${gradient})`} stroke="white" d="M24 7Q15-1 2 2v25q13-2 22 6 9-8 22-6V2Q33-1 24 7v26" />
    </svg>
  );
}
