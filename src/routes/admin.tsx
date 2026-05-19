import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ADMIN_CODE, isAdmin, signInAdmin, signOutAdmin } from "@/lib/admin";
import { supabase } from "@/integrations/supabase/client";
import {
  adminAddManualBlock,
  adminAddSlotMapping,
  adminDeleteManualBlock,
  adminDeleteSlotMapping,
} from "@/lib/admin.functions";
import { generateRooms } from "@/lib/rooms";
import { ACADEMIC_HOURS } from "@/lib/academic-hours";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — RoomFinder" },
      { name: "description", content: "Manage classroom slots and overrides." },
    ],
  }),
  component: AdminPage,
});

const ALL_ROOMS = generateRooms();
const ROOM_OPTIONS = ALL_ROOMS.map((r) => r.id);

function AdminPage() {
  const navigate = useNavigate();
  void navigate;
  const [authed, setAuthed] = useState(false);
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    setAuthed(isAdmin());
  }, []);

  if (!authed) {
    return (
      <main className="min-h-screen bg-background">
        <div
          className="rounded-b-[2rem] px-5 pb-10 pt-8 text-primary-foreground"
          style={{ background: "var(--gradient-hero)" }}
        >
          <Link to="/" className="text-xs text-primary-foreground/80">← Back</Link>
          <h1 className="mt-4 text-2xl font-bold">Admin sign in</h1>
          <p className="mt-1 text-sm text-primary-foreground/80">
            Enter your admin access code to manage rooms.
          </p>
        </div>
        <form
          className="mx-auto mt-6 max-w-md rounded-3xl border border-border bg-card p-6 shadow-[var(--shadow-md)] mx-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (signInAdmin(code)) {
              setAuthed(true);
              setErr("");
            } else {
              setErr("Wrong code. Try again.");
            }
          }}
        >
          <label className="text-sm font-medium">Admin code</label>
          <input
            type="password"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="••••••••"
            className="mt-1.5 h-12 w-full rounded-xl border border-input bg-background px-4 text-base outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            autoFocus
          />
          {err && <p className="mt-2 text-xs text-destructive">{err}</p>}
          <button
            className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-xl text-base font-semibold text-primary-foreground"
            style={{ background: "var(--gradient-primary)" }}
          >
            Sign in
          </button>
          <p className="mt-3 text-[11px] text-muted-foreground">
            Hint for setup/demo: the default code is <code>{ADMIN_CODE}</code>
          </p>
        </form>
      </main>
    );
  }

  return <AdminConsole onSignOut={() => { signOutAdmin(); setAuthed(false); }} />;
}

function AdminConsole({ onSignOut }: { onSignOut: () => void }) {
  const qc = useQueryClient();
  const [tab, setTab] = useState<"slots" | "blocks" | "schedule">("slots");

  const mappings = useQuery({
    queryKey: ["slot_mappings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("slot_mappings")
        .select("id, slot, room_id, label")
        .order("slot");
      if (error) throw error;
      return data;
    },
  });
  const blocks = useQuery({
    queryKey: ["manual_blocks"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("manual_blocks")
        .select("id, room_id, starts_at, ends_at, reason")
        .order("starts_at");
      if (error) throw error;
      return data;
    },
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["slot_mappings"] });
    qc.invalidateQueries({ queryKey: ["manual_blocks"] });
  };

  return (
    <main className="min-h-screen bg-background pb-12">
      <header
        className="rounded-b-[2rem] px-5 pb-6 pt-6 text-primary-foreground shadow-[var(--shadow-md)]"
        style={{ background: "var(--gradient-hero)" }}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-primary-foreground/70">
              Admin
            </p>
            <h1 className="mt-1 text-2xl font-bold">Room management</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/dashboard"
              className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium backdrop-blur hover:bg-white/25"
            >
              Student view
            </Link>
            <button
              onClick={onSignOut}
              className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium backdrop-blur hover:bg-white/25"
            >
              Sign out
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-white/10 p-1 backdrop-blur">
          {([
            ["slots", "Slots"],
            ["blocks", "Blocks"],
            ["schedule", "Schedule"],
          ] as const).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`rounded-xl py-2 text-sm font-semibold transition ${
                tab === k ? "bg-white text-primary shadow-sm" : "text-primary-foreground/80"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <section className="mx-auto max-w-md px-5 pt-6">
        {tab === "slots" && (
          <SlotManager
            rows={mappings.data ?? []}
            onChange={invalidate}
          />
        )}
        {tab === "blocks" && (
          <BlockManager rows={blocks.data ?? []} onChange={invalidate} />
        )}
        {tab === "schedule" && (
          <ScheduleView mappings={mappings.data ?? []} blocks={blocks.data ?? []} />
        )}
      </section>
    </main>
  );
}

function SlotManager({
  rows,
  onChange,
}: {
  rows: Array<{ id: string; slot: string; room_id: string; label: string | null }>;
  onChange: () => void;
}) {
  const [slot, setSlot] = useState("");
  const [roomId, setRoomId] = useState(ROOM_OPTIONS[0] ?? "");
  const [label, setLabel] = useState("");
  const [warn, setWarn] = useState("");

  const add = useMutation({
    mutationFn: () =>
      adminAddSlotMapping({
        data: {
          adminCode: ADMIN_CODE,
          slot,
          roomId,
          label: label || undefined,
        },
      }),
    onSuccess: (res) => {
      setSlot("");
      setLabel("");
      setWarn(res.conflict ? "⚠ This slot is already assigned to a different room. Both entries are now active." : "");
      onChange();
    },
    onError: (e: Error) => setWarn(e.message),
  });

  const del = useMutation({
    mutationFn: (id: string) =>
      adminDeleteSlotMapping({ data: { adminCode: ADMIN_CODE, id } }),
    onSuccess: onChange,
  });

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-sm)]">
        <h2 className="text-sm font-semibold">Add slot mapping</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Theory slots A–L map to academic hours 1–12. Lab slots use P1–P24.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <input
            value={slot}
            onChange={(e) => setSlot(e.target.value.toUpperCase())}
            placeholder="Slot (e.g. A, P17)"
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
          />
          <select
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
          >
            {ROOM_OPTIONS.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Label (optional, e.g. Embedded Lab)"
          className="mt-2 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
        />
        <button
          onClick={() => add.mutate()}
          disabled={!slot || !roomId || add.isPending}
          className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-lg text-sm font-semibold text-primary-foreground disabled:opacity-50"
          style={{ background: "var(--gradient-primary)" }}
        >
          {add.isPending ? "Adding…" : "Add mapping"}
        </button>
        {warn && <p className="mt-2 text-xs text-warning">{warn}</p>}
      </div>

      <div className="rounded-2xl border border-border bg-card shadow-[var(--shadow-sm)]">
        <div className="border-b border-border p-4">
          <h2 className="text-sm font-semibold">Active mappings ({rows.length})</h2>
        </div>
        <ul className="divide-y divide-border">
          {rows.length === 0 && (
            <li className="p-4 text-sm text-muted-foreground">No mappings yet.</li>
          )}
          {rows.map((r) => (
            <li key={r.id} className="flex items-center justify-between p-3 text-sm">
              <div>
                <p className="font-semibold">
                  Slot {r.slot} → {r.room_id}
                </p>
                {r.label && (
                  <p className="text-xs text-muted-foreground">{r.label}</p>
                )}
              </div>
              <button
                onClick={() => del.mutate(r.id)}
                className="rounded-full border border-border px-3 py-1 text-xs hover:border-destructive hover:text-destructive"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function toLocalInput(d: Date) {
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function BlockManager({
  rows,
  onChange,
}: {
  rows: Array<{ id: string; room_id: string; starts_at: string; ends_at: string; reason: string }>;
  onChange: () => void;
}) {
  const initStart = useMemo(() => toLocalInput(new Date()), []);
  const initEnd = useMemo(() => {
    const d = new Date();
    d.setHours(d.getHours() + 1);
    return toLocalInput(d);
  }, []);

  const [roomId, setRoomId] = useState(ROOM_OPTIONS[0] ?? "");
  const [startsAt, setStartsAt] = useState(initStart);
  const [endsAt, setEndsAt] = useState(initEnd);
  const [reason, setReason] = useState("Seminar");
  const [err, setErr] = useState("");

  const add = useMutation({
    mutationFn: () =>
      adminAddManualBlock({
        data: {
          adminCode: ADMIN_CODE,
          roomId,
          startsAt: new Date(startsAt).toISOString(),
          endsAt: new Date(endsAt).toISOString(),
          reason,
        },
      }),
    onSuccess: () => {
      setErr("");
      onChange();
    },
    onError: (e: Error) => setErr(e.message),
  });

  const del = useMutation({
    mutationFn: (id: string) =>
      adminDeleteManualBlock({ data: { adminCode: ADMIN_CODE, id } }),
    onSuccess: onChange,
  });

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-sm)]">
        <h2 className="text-sm font-semibold">Block a room</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Use for seminars, events, exams, or temporary closures.
        </p>
        <select
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          className="mt-3 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
        >
          {ROOM_OPTIONS.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <label className="text-xs">
            Start
            <input
              type="datetime-local"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-2 text-sm"
            />
          </label>
          <label className="text-xs">
            End
            <input
              type="datetime-local"
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-2 text-sm"
            />
          </label>
        </div>
        <input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason"
          className="mt-2 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
        />
        <button
          onClick={() => add.mutate()}
          disabled={add.isPending}
          className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-lg text-sm font-semibold text-primary-foreground disabled:opacity-50"
          style={{ background: "var(--gradient-primary)" }}
        >
          {add.isPending ? "Blocking…" : "Block room"}
        </button>
        {err && <p className="mt-2 text-xs text-destructive">{err}</p>}
      </div>

      <div className="rounded-2xl border border-border bg-card shadow-[var(--shadow-sm)]">
        <div className="border-b border-border p-4">
          <h2 className="text-sm font-semibold">Active blocks ({rows.length})</h2>
        </div>
        <ul className="divide-y divide-border">
          {rows.length === 0 && (
            <li className="p-4 text-sm text-muted-foreground">No blocks scheduled.</li>
          )}
          {rows.map((r) => (
            <li key={r.id} className="flex items-center justify-between p-3 text-sm">
              <div>
                <p className="font-semibold">{r.room_id} — {r.reason}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(r.starts_at).toLocaleString()} → {new Date(r.ends_at).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => del.mutate(r.id)}
                className="rounded-full border border-border px-3 py-1 text-xs hover:border-destructive hover:text-destructive"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ScheduleView({
  mappings,
  blocks,
}: {
  mappings: Array<{ slot: string; room_id: string; label: string | null }>;
  blocks: Array<{ room_id: string; reason: string; starts_at: string; ends_at: string }>;
}) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card shadow-[var(--shadow-sm)]">
        <div className="border-b border-border p-4">
          <h2 className="text-sm font-semibold">Academic hours</h2>
        </div>
        <ul className="divide-y divide-border text-sm">
          {ACADEMIC_HOURS.map((h) => (
            <li key={h.number} className="flex items-center justify-between p-3">
              <span className="font-medium">{h.label}</span>
              <span className="tabular-nums text-muted-foreground">
                {fmt(h.start)} – {fmt(h.end)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-border bg-card shadow-[var(--shadow-sm)]">
        <div className="border-b border-border p-4">
          <h2 className="text-sm font-semibold">All slot mappings</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-muted-foreground">
            <tr>
              <th className="p-3">Slot</th>
              <th className="p-3">Room</th>
              <th className="p-3">Label</th>
            </tr>
          </thead>
          <tbody>
            {mappings.map((m, i) => (
              <tr key={i} className="border-t border-border">
                <td className="p-3 font-semibold">{m.slot}</td>
                <td className="p-3">{m.room_id}</td>
                <td className="p-3 text-muted-foreground">{m.label ?? "—"}</td>
              </tr>
            ))}
            {mappings.length === 0 && (
              <tr><td colSpan={3} className="p-4 text-center text-muted-foreground">No mappings.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="rounded-2xl border border-border bg-card shadow-[var(--shadow-sm)]">
        <div className="border-b border-border p-4">
          <h2 className="text-sm font-semibold">Manual blocks ({blocks.length})</h2>
        </div>
        <ul className="divide-y divide-border text-sm">
          {blocks.length === 0 && (
            <li className="p-4 text-muted-foreground">None scheduled.</li>
          )}
          {blocks.map((b, i) => (
            <li key={i} className="p-3">
              <p className="font-semibold">{b.room_id} — {b.reason}</p>
              <p className="text-xs text-muted-foreground">
                {new Date(b.starts_at).toLocaleString()} → {new Date(b.ends_at).toLocaleString()}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function fmt(m: number) {
  const h24 = Math.floor(m / 60);
  const min = m % 60;
  const ampm = h24 >= 12 ? "PM" : "AM";
  const h = ((h24 + 11) % 12) + 1;
  return `${h}:${min.toString().padStart(2, "0")} ${ampm}`;
}
