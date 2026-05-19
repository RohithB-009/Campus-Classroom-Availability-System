// Academic hour timetable (minutes from midnight)
export interface AcademicHour {
  number: number;
  start: number;
  end: number;
  label: string;
}

const t = (h: number, m: number) => h * 60 + m;

export const ACADEMIC_HOURS: AcademicHour[] = [
  { number: 1, start: t(8, 0), end: t(8, 50), label: "Hour 1" },
  { number: 2, start: t(8, 50), end: t(9, 40), label: "Hour 2" },
  { number: 3, start: t(9, 45), end: t(10, 35), label: "Hour 3" },
  { number: 4, start: t(10, 40), end: t(11, 30), label: "Hour 4" },
  { number: 5, start: t(11, 35), end: t(12, 25), label: "Hour 5" },
  { number: 6, start: t(12, 30), end: t(13, 20), label: "Hour 6" },
  { number: 7, start: t(13, 25), end: t(14, 15), label: "Hour 7" },
  { number: 8, start: t(14, 20), end: t(15, 10), label: "Hour 8" },
  { number: 9, start: t(15, 10), end: t(16, 0), label: "Hour 9" },
  { number: 10, start: t(16, 0), end: t(16, 50), label: "Hour 10" },
  { number: 11, start: t(16, 50), end: t(17, 30), label: "Hour 11" },
  { number: 12, start: t(17, 30), end: t(18, 10), label: "Hour 12" },
];

// Slot letter -> academic hour numbers occupied per day.
// Theory slots A..L map 1:1 to hours 1..12.
// Lab slots P{n} occupy two consecutive hours, paired by index.
export function slotToHours(slot: string): number[] {
  const s = slot.trim().toUpperCase();
  if (/^[A-L]$/.test(s)) {
    return [s.charCodeAt(0) - 64]; // A=1 ... L=12
  }
  const lab = s.match(/^P(\d{1,2})$/);
  if (lab) {
    const n = parseInt(lab[1], 10);
    // Pair labs: P1-P2 share hours 1-2, P3-P4 share 3-4, etc.
    const pairIdx = Math.floor((n - 1) / 2); // 0-based pair
    const startHour = ((pairIdx * 2) % 12) + 1;
    return [startHour, Math.min(startHour + 1, 12)];
  }
  return [];
}

export function hoursToTimeRanges(hours: number[]): { start: number; end: number }[] {
  return hours
    .map((h) => ACADEMIC_HOURS.find((x) => x.number === h))
    .filter((x): x is AcademicHour => !!x)
    .map((x) => ({ start: x.start, end: x.end }));
}

export function currentAcademicHour(now: number): AcademicHour | null {
  return (
    ACADEMIC_HOURS.find((h) => now >= h.start && now < h.end) ?? null
  );
}
