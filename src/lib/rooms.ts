import { slotToHours, hoursToTimeRanges, ACADEMIC_HOURS } from "./academic-hours";

export type Building = "Tech Park 1" | "Tech Park 2";

export interface Slot {
  start: number; // minutes from midnight
  end: number;
  source: "timetable" | "manual";
  reason?: string;
}

export interface Room {
  id: string;
  building: Building;
  floor: number; // 1..5
  number: string;
}

export interface SlotMappingRow {
  id: string;
  slot: string;
  room_id: string;
  label: string | null;
}

export interface ManualBlockRow {
  id: string;
  room_id: string;
  starts_at: string;
  ends_at: string;
  reason: string;
}

const FLOORS = 5;
const ROOMS_PER_BUILDING = 75;
const ROOMS_PER_FLOOR = 15;

export function generateRooms(): Room[] {
  const rooms: Room[] = [];
  const buildings: Building[] = ["Tech Park 1", "Tech Park 2"];
  for (const building of buildings) {
    const prefix = building === "Tech Park 1" ? "TP1" : "TP2";
    for (let i = 0; i < ROOMS_PER_BUILDING; i++) {
      const floor = Math.floor(i / ROOMS_PER_FLOOR) + 1;
      const idx = (i % ROOMS_PER_FLOOR) + 1;
      const number = `${prefix}-${floor}${idx.toString().padStart(2, "0")}`;
      rooms.push({ id: number, building, floor, number });
    }
  }
  return rooms;
}

void FLOORS;

export function nowMinutes(date = new Date()) {
  return date.getHours() * 60 + date.getMinutes();
}

export function formatMinutes(m: number) {
  const h24 = Math.floor(m / 60);
  const min = m % 60;
  const ampm = h24 >= 12 ? "PM" : "AM";
  const h = ((h24 + 11) % 12) + 1;
  return `${h}:${min.toString().padStart(2, "0")} ${ampm}`;
}

export function formatDuration(mins: number) {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export interface RoomAvailability {
  room: Room;
  isAvailable: boolean;
  freeUntil: number | null; // null = free for rest of day
  freeForMins: number;
  occupiedUntil?: number;
  reason?: string;
}

const DAY_END = ACADEMIC_HOURS[ACADEMIC_HOURS.length - 1].end;

/** Build occupancy slots for a room from slot mappings + manual blocks (today). */
export function buildSchedule(
  room: Room,
  mappings: SlotMappingRow[],
  blocks: ManualBlockRow[],
  date: Date,
): Slot[] {
  const out: Slot[] = [];

  for (const m of mappings.filter((x) => x.room_id === room.id)) {
    const hours = slotToHours(m.slot);
    for (const r of hoursToTimeRanges(hours)) {
      out.push({ ...r, source: "timetable", reason: m.label ?? `Slot ${m.slot}` });
    }
  }

  const dayStart = new Date(date);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(date);
  dayEnd.setHours(23, 59, 59, 999);

  for (const b of blocks.filter((x) => x.room_id === room.id)) {
    const s = new Date(b.starts_at);
    const e = new Date(b.ends_at);
    if (e < dayStart || s > dayEnd) continue;
    const start = Math.max(0, (s.getHours() * 60 + s.getMinutes()) * (s >= dayStart ? 1 : 0));
    const startMin = s < dayStart ? 0 : s.getHours() * 60 + s.getMinutes();
    const endMin = e > dayEnd ? 24 * 60 : e.getHours() * 60 + e.getMinutes();
    void start;
    out.push({ start: startMin, end: endMin, source: "manual", reason: b.reason });
  }

  return out.sort((a, b) => a.start - b.start);
}

export function getAvailability(
  room: Room,
  schedule: Slot[],
  now: number,
): RoomAvailability {
  const ongoing = schedule.find((s) => now >= s.start && now < s.end);
  if (ongoing) {
    return {
      room,
      isAvailable: false,
      freeUntil: ongoing.end,
      freeForMins: 0,
      occupiedUntil: ongoing.end,
      reason: ongoing.reason,
    };
  }
  const next = schedule.find((s) => s.start > now);
  if (!next) {
    return {
      room,
      isAvailable: true,
      freeUntil: null,
      freeForMins: Math.max(0, DAY_END - now),
    };
  }
  return {
    room,
    isAvailable: true,
    freeUntil: next.start,
    freeForMins: next.start - now,
  };
}

export function floorDistanceLabel(roomFloor: number, currentFloor: number) {
  const diff = roomFloor - currentFloor;
  if (diff === 0) return "Same floor";
  if (diff > 0) return `+${diff} floor${diff > 1 ? "s" : ""}`;
  return `${diff} floor${diff < -1 ? "s" : ""}`;
}
