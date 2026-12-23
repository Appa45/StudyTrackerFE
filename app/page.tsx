import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, ChartNoAxesColumnIncreasing, Sparkles } from "lucide-react";
import BookLogo from "../components/BookLogo";
import MobileMenu from "./MobileMenu";

const features = [
  { name: "Study planner", Icon: CalendarDays, color: "bg-blue-50 text-blue-600" },
  { name: "Progress tracking", Icon: ChartNoAxesColumnIncreasing, color: "bg-emerald-50 text-emerald-600" },
  { name: "AI tutor", Icon: Sparkles, color: "bg-purple-50 text-purple-600" },
];

export default function Home() {
  const links = (
    <>
      <a href="#features">Features</a>
      <a href="#how-it-works">How it works</a>
      <a href="#about">About</a>
    </>
  );

  return (
    <main className="min-h-screen bg-white font-sans text-[#090d3c]">
      <div className="mx-auto max-w-7xl px-3 sm:px-6">
        <header className="relative flex items-center justify-between gap-2 px-1 py-5 md:px-6 lg:px-14 lg:py-7">
          <Link href="/" className="flex items-center gap-1.5 text-lg font-extrabold tracking-tight sm:text-2xl">
            <BookLogo className="w-8 sm:w-11" />
            StudyTrack
          </Link>
          <nav className="hidden gap-7 font-medium md:flex [&_a:hover]:text-blue-700">{links}</nav>
          <div className="flex items-center gap-3 md:gap-6">
            <Link href="/login" className="hidden font-medium hover:text-blue-700 md:block">Log in</Link>
            <Link href="/register" className="rounded-xl bg-[#241dce] px-4 py-3 text-sm font-bold text-white hover:bg-indigo-800 sm:px-6 sm:text-base">Sign up</Link>
            <MobileMenu>{links}<Link href="/login">Log in</Link></MobileMenu>
          </div>
        </header>

        <section className="grid items-center rounded-[1.75rem] bg-linear-to-br from-[#edf5ff] to-[#dce9ff] px-5 pb-6 md:grid-cols-2 md:rounded-[2.5rem] md:px-[5%] md:pb-3">
          <div className="pt-8 md:py-10">
            <h1 className="text-[clamp(2.4rem,12vw,4rem)] leading-[1.03] font-extrabold tracking-[-0.055em] md:text-[clamp(3rem,6.4vw,5.2rem)]">
              Plan. Learn.<br />
              <span className="relative inline-block text-[#241dce]">
                Improve.
                <svg aria-hidden="true" viewBox="0 0 240 32" className="absolute top-full left-[16%] w-3/5">
                  <path d="M5 27Q98 -3 235 6" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="mt-8 max-w-[34ch] text-lg leading-snug text-[#273359] lg:mt-12 lg:text-2xl">
              Organize your topics, track progress, and get help from your AI tutor.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:mt-9 lg:gap-5">
              <Link href="/register" className="flex items-center justify-center gap-3 rounded-xl bg-[#241dce] px-5 py-3.5 font-bold text-white hover:bg-indigo-800 lg:px-8 lg:text-lg">
                Get started <ArrowRight aria-hidden size={21} />
              </Link>
              <a href="#how-it-works" className="rounded-xl border border-indigo-300 bg-white px-5 py-3.5 text-center font-bold hover:bg-indigo-50 lg:px-8 lg:text-lg">How it works</a>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[520px]">
            <Image src="/home-study.webp" alt="" width={1254} height={1254} preload sizes="(min-width: 768px) 45vw, 95vw" className="w-full drop-shadow-[0_16px_12px_#32368b38]" />
            <div aria-hidden="true" className="absolute right-0 bottom-0 flex items-center gap-3 rounded-2xl bg-white px-4 py-2 text-sm shadow-xl lg:bottom-4 lg:px-5 lg:py-3 lg:text-lg">
              <span className="grid size-10 place-items-center rounded-full bg-[conic-gradient(#302de0_66.67%,#e2e8fc_0)] lg:size-14">
                <span className="size-[72%] rounded-full bg-white" />
              </span>
              <div><strong>8 of 12 topics</strong><p className="text-slate-600">Completed</p></div>
            </div>
          </div>
        </section>

        <section id="features" className="px-2 py-10 md:px-6 lg:px-12">
          <h2 className="text-center text-2xl font-extrabold tracking-tight lg:text-4xl">Everything you need to stay on track</h2>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {features.map(({ name, Icon, color }) => (
              <div key={name} className="flex items-center gap-3 rounded-2xl border border-slate-200 p-4 lg:gap-5 lg:px-6">
                <span className={"rounded-2xl p-3 " + color}><Icon aria-hidden size={30} /></span>
                <h3 className="font-bold lg:text-xl">{name}</h3>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* ================= HOW IT WORKS ================= */}
      <section
        id="how-it-works"
        className="px-6 py-20"
      >

        <div className="mx-auto max-w-7xl">

          <div className="text-center">

            <p className="font-semibold text-indigo-600">
              HOW IT WORKS
            </p>

            <h2 className="mt-2 text-3xl font-bold">
              Start learning in three simple steps
            </h2>

          </div>


          <div className="mt-12 grid gap-8 md:grid-cols-3">

            <Step
              number="01"
              title="Create your topics"
              description="Add the subjects and topics you want to learn."
            />

            <Step
              number="02"
              title="Track your progress"
              description="Update your progress as you complete each topic."
            />

            <Step
              number="03"
              title="Get AI help"
              description="Ask the AI Tutor when you need a simpler explanation."
            />

          </div>

        </div>

      </section>


      {/* ================= CTA ================= */}
      <section className="px-6 pb-20">

        <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl bg-indigo-600 px-8 py-14 text-center text-white md:px-16">

          <h2 className="text-3xl font-bold md:text-4xl">
            Ready to improve your learning?
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-indigo-100">
            Start organizing your study journey with
            StudyTrack today.
          </p>

          <Link
            href="/register"
            className="mt-8 inline-block rounded-xl bg-white px-7 py-3.5 font-semibold text-indigo-600 transition hover:bg-indigo-50"
          >
            Create Free Account →
          </Link>

        </div>

      </section>


      {/* ================= FOOTER ================= */}
      <footer
        id="about"
        className="border-t border-slate-100 bg-white"
      >

        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 sm:flex-row sm:items-center sm:justify-between">

          <div>

            <p className="font-bold text-indigo-600">
              StudyTrack
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Plan. Learn. Improve.
            </p>

          </div>

          <p className="text-sm text-slate-400">
            © 2026 StudyTrack. All rights reserved.
          </p>

        </div>

      </footer>

    </main>
  );
}


function Step({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="text-center">

      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 font-bold text-white">
        {number}
      </div>

      <h3 className="mt-5 text-xl font-bold">
        {title}
      </h3>

      <p className="mt-3 text-slate-600">
        {description}
      </p>

    </div>
  );
}
