import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { getSession, setSession } from "@/lib/auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "RoomFinder — Find empty classrooms on campus" },
      {
        name: "description",
        content:
          "Find available empty classrooms in Tech Park 1 and Tech Park 2 in seconds.",
      },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [studentId, setStudentId] = useState("");

  useEffect(() => {
    if (getSession()) navigate({ to: "/dashboard" });
  }, [navigate]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !studentId.trim()) return;
    setSession({ name: name.trim(), studentId: studentId.trim() });
    navigate({ to: "/dashboard" });
  };

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div
        className="absolute inset-0 -z-10"
        style={{ background: "var(--gradient-hero)" }}
        aria-hidden
      />
      <div className="absolute inset-0 -z-10 opacity-30 [background-image:radial-gradient(circle_at_20%_10%,white,transparent_40%),radial-gradient(circle_at_80%_90%,white,transparent_40%)]" aria-hidden />

      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-between px-6 py-10 text-primary-foreground">
        <header className="pt-6">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
              <DoorIcon className="h-5 w-5" />
            </div>
            <span className="text-lg font-semibold tracking-tight">RoomFinder</span>
          </div>
          <h1 className="mt-10 text-4xl font-bold leading-tight tracking-tight">
            Find an empty classroom in seconds.
          </h1>
          <p className="mt-3 text-base text-primary-foreground/80">
            Tech Park 1 & 2 — live availability based on today's schedule.
          </p>
        </header>

        <form
          onSubmit={onSubmit}
          className="mt-10 rounded-3xl bg-card p-6 text-card-foreground shadow-[var(--shadow-lg)]"
        >
          <h2 className="text-xl font-semibold">Student sign in</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Quick access — no password needed.
          </p>

          <label className="mt-5 block text-sm font-medium">Full name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Johnson"
            className="mt-1.5 h-12 w-full rounded-xl border border-input bg-background px-4 text-base outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            required
          />

          <label className="mt-4 block text-sm font-medium">Student ID</label>
          <input
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            placeholder="22BCE1234"
            className="mt-1.5 h-12 w-full rounded-xl border border-input bg-background px-4 text-base outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            required
          />

          <button
            type="submit"
            className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-xl bg-primary text-base font-semibold text-primary-foreground shadow-[var(--shadow-glow)] transition-transform active:scale-[0.98]"
            style={{ background: "var(--gradient-primary)" }}
          >
            Continue
          </button>
        </form>

        <footer className="pt-8 text-center text-xs text-primary-foreground/70">
          For campus students • {new Date().getFullYear()} ·{" "}
          <a href="/admin" className="underline underline-offset-2 hover:text-primary-foreground">
            Admin
          </a>
        </footer>
      </div>
    </main>
  );
}

function DoorIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M4 21h16M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M14 12h.01" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
