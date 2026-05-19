import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { clearSession, getSession, type SessionUser } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import {
  type Building,
  buildSchedule,
  floorDistanceLabel,
  formatDuration,
  formatMinutes,
  generateRooms,
  getAvailability,
  type ManualBlockRow,
  nowMinutes,
  type RoomAvailability,
  type SlotMappingRow,
} from "@/lib/rooms";
import {
  ACADEMIC_HOURS,
  currentAcademicHour,
} from "@/lib/academic-hours";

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
  const [view, setView] = useState<"available" | "occupied">("available");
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

  const { data: mappings = [] } = useQuery({
    queryKey: ["slot_mappings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("slot_mappings")
        .select("id, slot, room_id, label");
      if (error) throw error;
      return data as SlotMappingRow[];
    },
  });

  const { data: blocks = [] } = useQuery({
    queryKey: ["manual_blocks"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("manual_blocks")
        .select("id, room_id, starts_at, ends_at, reason");
      if (error) throw error;
      return data as ManualBlockRow[];
    },
    refetchInterval: 30_000,
  });

  const academicHour = currentAcademicHour(now);

  const availabilities = useMemo<RoomAvailability[]>(() => {
    return ALL_ROOMS.filter((r) => r.building === building).map((r) => {
      const sched = buildSchedule(r, mappings, blocks, clock);
      return getAvailability(r, sched, now);
    });
  }, [building, now, mappings, blocks, clock]);

  const visible = useMemo(() => {
    const filtered = availabilities.filter((a) =>
      view === "available" ? a.isAvailable : !a.isAvailable,
    );
    const scoped = nearbyOnly
      ? filtered.filter((a) => Math.abs(a.room.floor - floor) <= 1)
      : filtered;
    return [...scoped].sort((a, b) => {
      const da = Math.abs(a.room.floor - floor);
      const db = Math.abs(b.room.floor - floor);
      if (da !== db) return da - db;
      if (view === "available") return b.freeForMins - a.freeForMins;
      return (a.occupiedUntil ?? 0) - (b.occupiedUntil ?? 0);
    });
  }, [availabilities, floor, nearbyOnly, view]);

  const availableCount = availabilities.filter((a) => a.isAvailable).length;
  const occupiedCount = availabilities.length - availableCount;
  const best = view === "available" ? visible[0] : undefined;

  if (!user) return null;

  return (
    <main className="min-h-screen bg-background pb-12">
      <header
        className="rounded-b-[2rem] px-5 pb-6 pt-6 text-primary-foreground shadow-[var(--shadow-md)]"
        style={{ background: "var(--gradient-hero)" }}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-primary-foreground/70">
              Hi, {user.name.split(" ")[0]}
            </p>
            <h1 className="mt-1 text-2xl font-bold">RoomFinder</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-right">
              <p className="text-xs text-primary-foreground/70">Now</p>
              <p className="text-sm font-semibold tabular-nums">
                {clock.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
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

        <div className="mt-4 rounded-2xl bg-white/10 p-3 backdrop-blur">
          <p className="text-[11px] uppercase tracking-wider text-primary-foreground/70">
            Current academic hour
          </p>
          {academicHour ? (
            <p className="mt-0.5 text-sm font-semibold">
              {academicHour.label} • {formatMinutes(academicHour.start)} – {formatMinutes(academicHour.end)}
            </p>
          ) : (
            <p className="mt-0.5 text-sm font-semibold">Outside class hours</p>
          )}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 rounded-2xl bg-white/10 p-1 backdrop-blur">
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
        <div className="grid grid-cols-3 gap-3">
          <Stat label="Available" value={availableCount} tone="success" />
          <Stat label="Occupied" value={occupiedCount} tone="destructive" />
          <Stat
            label="On floor"
            value={availabilities.filter((a) => a.room.floor === floor && a.isAvailable).length}
          />
        </div>

        {best && (
          <article
            className="mt-6 overflow-hidden rounded-3xl p-5 text-primary-foreground shadow-[var(--shadow-lg)]"
            style={{ background: "var(--gradient-primary)" }}
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary-foreground/80">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-white" />
              Best nearby
            </div>
            <div className="mt-2 flex items-end justify-between">
              <div>
                <p className="text-3xl font-bold tracking-tight">{best.room.number}</p>
                <p className="mt-1 text-sm text-primary-foreground/80">
                  Floor {best.room.floor} • {floorDistanceLabel(best.room.floor, floor)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-primary-foreground/80">Available till</p>
                <p className="text-xl font-bold">
                  {best.freeUntil === null ? "Rest of day" : formatMinutes(best.freeUntil)}
                </p>
                <p className="text-[11px] text-primary-foreground/80">
                  {best.freeUntil === null ? "" : `~${formatDuration(best.freeForMins)}`}
                </p>
              </div>
            </div>
          </article>
        )}

        <div className="mt-6 grid grid-cols-2 gap-2 rounded-2xl bg-muted p-1">
          {(["available", "occupied"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`rounded-xl py-2 text-sm font-semibold transition ${
                view === v
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground"
              }`}
            >
              {v === "available" ? "Available" : "Occupied"}
            </button>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">
            {nearbyOnly ? `Nearby (F${floor} ±1)` : "All floors"}
          </h2>
          <button
            onClick={() => setNearbyOnly((v) => !v)}
            className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            {nearbyOnly ? "Show all" : "Show nearby"}
          </button>
        </div>

        <div className="mt-3 space-y-2.5">
          {visible.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No rooms to show. Try the other view or building.
            </div>
          )}
          {visible.slice(0, 40).map((a) => (
            <RoomCard key={a.room.id} a={a} currentFloor={floor} />
          ))}
        </div>

        <p className="mt-8 text-center text-[11px] text-muted-foreground">
          Hours: {formatMinutes(ACADEMIC_HOURS[0].start)} – {formatMinutes(ACADEMIC_HOURS[ACADEMIC_HOURS.length - 1].end)}
        </p>
      </section>
    </main>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone?: "success" | "destructive";
}) {
  const toneClass =
    tone === "success"
      ? "text-success"
      : tone === "destructive"
        ? "text-destructive"
        : "text-foreground";
  return (
    <div
      className="rounded-2xl border border-border bg-card p-3 text-center shadow-[var(--shadow-sm)]"
      style={{ background: "var(--gradient-card)" }}
    >
      <p className={`text-2xl font-bold tabular-nums ${toneClass}`}>{value}</p>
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
              ? a.isAvailable
                ? "bg-success/15 text-success"
                : "bg-destructive/15 text-destructive"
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
            {a.reason ? ` • ${a.reason}` : ""}
          </p>
        </div>
      </div>
      <div className="text-right">
        {a.isAvailable ? (
          <>
            <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-semibold text-success">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              Free
            </span>
            <p className="mt-1 text-sm font-semibold text-foreground">
              {a.freeUntil === null ? "Rest of day" : `till ${formatMinutes(a.freeUntil)}`}
            </p>
            {a.freeUntil !== null && (
              <p className="text-[11px] text-muted-foreground">
                {formatDuration(a.freeForMins)} free
              </p>
            )}
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1 rounded-full bg-destructive/15 px-2 py-0.5 text-[11px] font-semibold text-destructive">
              <span className="h-1.5 w-1.5 rounded-full bg-destructive" />
              Occupied
            </span>
            <p className="mt-1 text-sm font-semibold text-foreground">
              free at {formatMinutes(a.occupiedUntil ?? 0)}
            </p>
          </>
        )}
      </div>
    </article>
  );
}
