import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  clearSession,
  getSession,
  type SessionUser,
} from "@/lib/auth";
import {
  type Building,
  floorDistanceLabel,
  formatDuration,
  formatMinutes,
  generateRooms,
  getAvailability,
  nowMinutes,
  type RoomAvailability,
} from "@/lib/rooms";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — RoomFinder" },
      { name: "description", content: "Live empty classrooms near you." },
    ],
  }),
  component: Dashboard,
});

const ALL_ROOMS = generateRooms();

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [building, setBuilding] = useState<Building>("Tech Park 1");
  const [floor, setFloor] = useState(1);
  const [nearbyOnly, setNearbyOnly] = useState(true);
  const [now, setNow] = useState(() => nowMinutes());
  const [clock, setClock] = useState(() => new Date());

  useEffect(() => {
    const s = getSession();
    if (!s) {
      navigate({ to: "/" });
      return;
    }
    setUser(s);
  }, [navigate]);

  useEffect(() => {
    const t = setInterval(() => {
      const d = new Date();
      setClock(d);
      setNow(nowMinutes(d));
    }, 30_000);
    return () => clearInterval(t);
  }, []);

  const availabilities = useMemo<RoomAvailability[]>(() => {
    return ALL_ROOMS.filter((r) => r.building === building)
      .map((r) => getAvailability(r, now))
      .filter((a) => a.isAvailable && a.freeForMins >= 10);
  }, [building, now]);

  const visible = useMemo(() => {
    const list = nearbyOnly
      ? availabilities.filter((a) => Math.abs(a.room.floor - floor) <= 1)
      : availabilities;
    return [...list].sort((a, b) => {
      const da = Math.abs(a.room.floor - floor);
      const db = Math.abs(b.room.floor - floor);
      if (da !== db) return da - db;
      return b.freeForMins - a.freeForMins;
    });
  }, [availabilities, floor, nearbyOnly]);

  const best = visible[0];

  if (!user) return null;

  return (
    <main className="min-h-screen bg-background pb-12">
      {/* Top bar */}
      <header
        className="rounded-b-[2rem] px-5 pb-8 pt-6 text-primary-foreground shadow-[var(--shadow-md)]"
        style={{ background: "var(--gradient-hero)" }}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-primary-foreground/70">
              Hi, {user.name.split(" ")[0]}
            </p>
            <h1 className="mt-1 text-2xl font-bold">RoomFinder</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs text-primary-foreground/70">Now</p>
              <p className="text-sm font-semibold tabular-nums">
                {clock.toLocaleTimeString([], {
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </p>
            </div>
            <button
              onClick={() => {
                clearSession();
                navigate({ to: "/" });
              }}
              className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium backdrop-blur hover:bg-white/25"
            >
              Sign out
            </button>
          </div>
        </div>

        {/* Building selector */}
        <div className="mt-6 grid grid-cols-2 gap-2 rounded-2xl bg-white/10 p-1 backdrop-blur">
          {(["Tech Park 1", "Tech Park 2"] as Building[]).map((b) => (
            <button
              key={b}
              onClick={() => setBuilding(b)}
              className={`rounded-xl py-2.5 text-sm font-semibold transition ${
                building === b
                  ? "bg-white text-primary shadow-sm"
                  : "text-primary-foreground/80"
              }`}
            >
              {b}
            </button>
          ))}
        </div>

        {/* Floor selector */}
        <div className="mt-3">
          <p className="mb-2 text-xs font-medium text-primary-foreground/80">
            Your current floor
          </p>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {[1, 2, 3, 4, 5].map((f) => (
              <button
                key={f}
                onClick={() => setFloor(f)}
                className={`flex h-11 min-w-[3rem] items-center justify-center rounded-xl px-3 text-sm font-semibold transition ${
                  floor === f
                    ? "bg-white text-primary shadow-sm"
                    : "bg-white/15 text-primary-foreground hover:bg-white/25"
                }`}
              >
                F{f}
              </button>
            ))}
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-md px-5 pt-6">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <Stat label="Available" value={availabilities.length.toString()} />
          <Stat
            label="Nearby"
            value={availabilities
              .filter((a) => Math.abs(a.room.floor - floor) <= 1)
              .length.toString()}
          />
          <Stat label="On floor" value={availabilities.filter((a) => a.room.floor === floor).length.toString()} />
        </div>

        {/* Best match */}
        {best && (
          <article
            className="mt-6 overflow-hidden rounded-3xl p-5 text-primary-foreground shadow-[var(--shadow-lg)]"
            style={{ background: "var(--gradient-primary)" }}
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary-foreground/80">
              <SparkIcon className="h-4 w-4" />
              Best nearby
            </div>
            <div className="mt-2 flex items-end justify-between">
              <div>
                <p className="text-3xl font-bold tracking-tight">
                  {best.room.number}
                </p>
                <p className="mt-1 text-sm text-primary-foreground/80">
                  Floor {best.room.floor} • {floorDistanceLabel(best.room.floor, floor)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-primary-foreground/80">Free for</p>
                <p className="text-xl font-bold">
                  {best.freeUntil === null ? "Rest of day" : formatDuration(best.freeForMins)}
                </p>
              </div>
            </div>
            {best.freeUntil !== null && (
              <p className="mt-3 text-xs text-primary-foreground/80">
                Available until {formatMinutes(best.freeUntil)}
              </p>
            )}
          </article>
        )}

        {/* Filter toggle */}
        <div className="mt-6 flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">
            {nearbyOnly ? "Nearby rooms" : "All available"}
          </h2>
          <button
            onClick={() => setNearbyOnly((v) => !v)}
            className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            {nearbyOnly ? "Show all" : "Show nearby"}
          </button>
        </div>

        {/* List */}
        <div className="mt-3 space-y-2.5">
          {visible.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No empty classrooms right now. Try the other building or remove the nearby filter.
            </div>
          )}
          {visible.slice(0, 30).map((a) => (
            <RoomCard key={a.room.id} a={a} currentFloor={floor} />
          ))}
        </div>
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div
      className="rounded-2xl border border-border bg-card p-3 text-center shadow-[var(--shadow-sm)]"
      style={{ background: "var(--gradient-card)" }}
    >
      <p className="text-2xl font-bold tabular-nums text-foreground">{value}</p>
      <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
    </div>
  );
}

function RoomCard({
  a,
  currentFloor,
}: {
  a: RoomAvailability;
  currentFloor: number;
}) {
  const sameFloor = a.room.floor === currentFloor;
  return (
    <article className="flex items-center justify-between rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-sm)]">
      <div className="flex items-center gap-3">
        <div
          className={`flex h-12 w-12 flex-col items-center justify-center rounded-xl text-xs font-bold ${
            sameFloor
              ? "bg-success/15 text-success"
              : "bg-secondary text-secondary-foreground"
          }`}
        >
          <span className="text-[10px] font-medium opacity-70">F</span>
          <span className="text-base leading-none">{a.room.floor}</span>
        </div>
        <div>
          <p className="text-base font-semibold text-foreground">{a.room.number}</p>
          <p className="text-xs text-muted-foreground">
            {floorDistanceLabel(a.room.floor, currentFloor)}
          </p>
        </div>
      </div>
      <div className="text-right">
        <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-semibold text-success">
          <span className="h-1.5 w-1.5 rounded-full bg-success" />
          Free
        </span>
        <p className="mt-1 text-sm font-semibold text-foreground">
          {a.freeUntil === null ? "Rest of day" : formatDuration(a.freeForMins)}
        </p>
        {a.freeUntil !== null && (
          <p className="text-[11px] text-muted-foreground">
            until {formatMinutes(a.freeUntil)}
          </p>
        )}
      </div>
    </article>
  );
}

function SparkIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 2l1.6 5.2L19 9l-5.4 1.8L12 16l-1.6-5.2L5 9l5.4-1.8L12 2zm6 12l.9 2.6L21 18l-2.1.9L18 22l-.9-2.6L15 18l2.1-1.4L18 14z" />
    </svg>
  );
}
