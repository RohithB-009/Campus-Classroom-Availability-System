export type Building = "Tech Park 1" | "Tech Park 2";

export interface Slot {
  start: number; // minutes from midnight
  end: number;
}

export interface Room {
  id: string;
  building: Building;
  floor: number; // 1..5
  number: string;
  schedule: Slot[];
}

const FLOORS = 5;
const ROOMS_PER_BUILDING = 75;
const ROOMS_PER_FLOOR = 15;

// Deterministic PRNG (mulberry32) so schedules don't change every render
function rng(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const MORNING: Slot = { start: 8 * 60, end: 12 * 60 + 30 };
const AFTERNOON: Slot = { start: 12 * 60 + 30, end: 16 * 60 + 50 };

function generateSchedule(seed: number): Slot[] {
  const r = rng(seed);
  const roll = r();
  if (roll < 0.3) return [MORNING, AFTERNOON]; // busy all day
  if (roll < 0.55) return [MORNING];
  if (roll < 0.75) return [AFTERNOON];
  if (roll < 0.88) {
    // partial morning
    return [{ start: 9 * 60, end: 10 * 60 + 30 }];
  }
  return []; // empty
}

export function generateRooms(): Room[] {
  const rooms: Room[] = [];
  const buildings: Building[] = ["Tech Park 1", "Tech Park 2"];
  for (const building of buildings) {
    const prefix = building === "Tech Park 1" ? "TP1" : "TP2";
    for (let i = 0; i < ROOMS_PER_BUILDING; i++) {
      const floor = Math.floor(i / ROOMS_PER_FLOOR) + 1;
      const idx = (i % ROOMS_PER_FLOOR) + 1;
      const number = `${prefix}-${floor}${idx.toString().padStart(2, "0")}`;
      rooms.push({
        id: number,
        building,
        floor,
        number,
        schedule: generateSchedule(hash(number)),
      });
    }
  }
  return rooms;
}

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
  freeUntil: number | null; // minutes; null = free for rest of day
  freeForMins: number;
  nextOccupiedSlot?: Slot;
}

const DAY_END = 18 * 60; // treat after 6PM as "free for the day"

export function getAvailability(room: Room, now: number): RoomAvailability {
  const sorted = [...room.schedule].sort((a, b) => a.start - b.start);
  const ongoing = sorted.find((s) => now >= s.start && now < s.end);
  if (ongoing) {
    return {
      room,
      isAvailable: false,
      freeUntil: ongoing.end,
      freeForMins: 0,
      nextOccupiedSlot: ongoing,
    };
  }
  const next = sorted.find((s) => s.start > now);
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
    nextOccupiedSlot: next,
  };
}

export function floorDistanceLabel(roomFloor: number, currentFloor: number) {
  const diff = roomFloor - currentFloor;
  if (diff === 0) return "Same floor";
  if (diff > 0) return `+${diff} floor${diff > 1 ? "s" : ""}`;
  return `${diff} floor${diff < -1 ? "s" : ""}`;
}
