/*
 * MOCK: activity records from January 2025 to November 2026, every version kept (PRODUCT.md §5 "Data").
 * November 2026 is open; every earlier month is closed. Missing values simply have no record (missing ≠ zero).
 *   · September–November 2026 are hand-written (they are what the demos and specs walk through).
 *   · Earlier months are generated from September with Qatar seasonality (cooling and electricity peak in summer),
 *     2025 running ~4% higher than 2026, and small month-to-month noise. Refrigerant is topped up every few months.
 *   · An asset only has records from the month it was added (assets.ts `addedOn`).
 * Invented demo values.
 */
import type { ActivityRecord, ActivityTypeId, Period, RecordVersion } from "@/types/domain";
import { activityTypes } from "./activity-types";
import { assets } from "./assets";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Newest first: November 2026 (open) back to January 2025 (closed). */
export const recordPeriods: Period[] = Array.from({ length: 23 }, (_, i) => {
  const y = 2026 - (i >= 11 ? 1 : 0);
  const m = (10 - i + 24) % 12; // 10 = November
  return { id: `${y}-${String(m + 1).padStart(2, "0")}`, label: `${MONTHS[m]} ${y}`, closed: i > 0 };
});
export const currentPeriodId = recordPeriods[0].id;
export const periodLabel = (id: string) => recordPeriods.find(p => p.id === id)?.label ?? id;
/** "Nov" for "2026-11". */
export const periodShort = (id: string) => SHORT_MONTHS[Number(id.slice(5)) - 1];

const ENTERED_BY: Record<string, string> = { f1: "Yusuf Ali", f2: "Priya Menon", f3: "Omar Haddad", org: "Omar Haddad" };
const EVIDENCE: Record<ActivityTypeId, string> = {
  "stationary-fuel": "fuel-delivery", vehicle: "fuel-card", gas: "gas-invoice", refrigerant: "service-report",
  electricity: "kahramaa-bill", cooling: "cooling-invoice", heat: "heat-invoice",
  water: "water-bill", purchases: "purchase-ledger", waste: "waste-collection-report", travel: "travel-statement",
};
const FIXED_ON: Record<string, string> = { "2026-11": "26 Nov 2026", "2026-10": "4 Nov 2026", "2026-09": "3 Oct 2026" };
/** Doha time (UTC+3) for the timeline. */
const FIXED_AT: Record<string, string> = { "2026-11": "2026-11-26T09:40:00+03:00", "2026-10": "2026-11-04T10:15:00+03:00", "2026-09": "2026-10-03T11:05:00+03:00" };

/** Entered on the 4th of the next month, mid-morning Doha time. */
function enteredOf(period: string) {
  if (FIXED_ON[period]) return { on: FIXED_ON[period], at: FIXED_AT[period] };
  const y = Number(period.slice(0, 4)), m = Number(period.slice(5));
  const ny = m === 12 ? y + 1 : y, nm = m === 12 ? 1 : m + 1;
  return { on: `4 ${SHORT_MONTHS[nm - 1]} ${ny}`, at: `${ny}-${String(nm).padStart(2, "0")}-04T10:00:00+03:00` };
}

/** Cooling and electricity follow the heat; fuel stays roughly flat. Relative to September (= 1). */
const SEASON = [.82, .84, .9, .97, 1.05, 1.12, 1.16, 1.14, 1, 1, .92, .86];
const seasonal = (t: ActivityTypeId) => t === "electricity" || t === "cooling";
/** Deterministic noise between −4% and +4%, so the demo looks the same on every load. */
const noise = (key: string) => { let h = 0; for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0; return 1 + ((h % 9) - 4) / 100; };

interface Seed {
  assetId: string;
  oct: number;
  nov?: number;
  unit?: string;
  novEstimated?: boolean;
  noSeptemberEvidence?: boolean;
  octCorrection?: { from: number; reason: string; on: string; at: string };
}

const seeds: Seed[] = [
  { assetId: "a-f1-gen", oct: 450, nov: 500 },
  { assetId: "a-f1-kitchen", oct: 280, nov: 300 },
  { assetId: "a-f1-chiller", oct: 2, noSeptemberEvidence: true },
  { assetId: "a-f1-mtr", oct: 47000, nov: 50000 },
  { assetId: "a-f1-cool", oct: 10500 },

  { assetId: "a-f2-gen", oct: 380, nov: 420, octCorrection: { from: 395, reason: "Generator log corrected: 15 L was a test run, not use", on: "12 Nov 2026", at: "2026-11-12T14:20:00+03:00" } },
  { assetId: "a-f2-kitchen", oct: 210 },
  { assetId: "a-f2-mtr", oct: 36000, nov: 37000 },
  { assetId: "a-f2-cool", oct: 8200 },

  { assetId: "a-f3-gen", oct: 300 },
  { assetId: "a-f3-kitchen", oct: 150 },
  { assetId: "a-f3-mtr", oct: 27400, nov: 28000, novEstimated: true },
  { assetId: "a-f3-cool", oct: 6000 },

  { assetId: "a-f4-gen", oct: 60, nov: 55 },
  { assetId: "a-f4-mtr", oct: 14500, nov: 15000 },

  { assetId: "a-f5-gen", oct: 520 },
  { assetId: "a-f5-chiller", oct: 3 },
  { assetId: "a-f5-mtr", oct: 61000, nov: 63500 },
  { assetId: "a-f5-cool", oct: 15800 },

  // Scope 3
  { assetId: "a-f1-water", oct: 4200, nov: 4300 },
  { assetId: "a-f1-fnb", oct: 182000 },
  { assetId: "a-f1-waste", oct: 18, nov: 17 },
  { assetId: "a-f1-recycle", oct: 6, nov: 6 },
  { assetId: "a-f2-water", oct: 3100, nov: 3200 },
  { assetId: "a-f2-fnb", oct: 141000, nov: 138000 },
  { assetId: "a-f2-waste", oct: 14 },
  { assetId: "a-f3-water", oct: 2300, nov: 2350 },
  { assetId: "a-f3-waste", oct: 9 },
  { assetId: "a-f4-water", oct: 900, nov: 950 },
  { assetId: "a-f4-clinical", oct: 1.2, nov: 1.3 },
  { assetId: "a-f5-water", oct: 3800, nov: 3900 },
  { assetId: "a-f5-supplies", oct: 220000 },
  { assetId: "a-f5-clinical", oct: 4.5, nov: 4.6 },
  { assetId: "a-f5-waste", oct: 7 },
  { assetId: "a-org-travel", oct: 85000, nov: 64000 },

  { assetId: "a-org-van", oct: 260, nov: 240 },
  { assetId: "a-org-truck1", oct: 1240, unit: "km" },
  { assetId: "a-org-truck2", oct: 310, nov: 330 },
];

/** "12 Jan 2025" → "2025-01". */
function monthOf(date: string) {
  const [, mon, y] = date.split(" ");
  return `${y}-${String(SHORT_MONTHS.indexOf(mon) + 1).padStart(2, "0")}`;
}

function build(seed: Seed): ActivityRecord[] {
  const asset = assets.find(a => a.id === seed.assetId);
  if (!asset) return [];
  const activityTypeId = asset.uses[0];
  const type = activityTypes[activityTypeId];
  const unit = seed.unit ?? asset.defaultUnit ?? type.units[0].unit;
  const by = ENTERED_BY[asset.facilityId] ?? "Omar Haddad";
  const from = monthOf(asset.addedOn);
  const version = (period: string, value: number, more: Partial<RecordVersion> = {}): RecordVersion => ({
    value, unit, basis: "actual", evidence: `${EVIDENCE[activityTypeId]}-${periodShort(period).toLowerCase()}-${period.slice(0, 4)}.pdf`, by, ...enteredOf(period), ...more,
  });
  const record = (period: string, versions: RecordVersion[]): ActivityRecord => ({
    id: `r-${asset.id}-${period}`, facilityId: asset.facilityId, assetId: asset.id, activityTypeId, period, versions,
  });

  // Small quantities (tonnes of waste) keep one decimal; the rest are whole numbers.
  const round = (n: number) => (seed.oct < 50 ? Math.round(n * 10) / 10 : Math.round(n));
  const sepValue = round(seed.oct * 0.96);
  const history = recordPeriods.slice(3).filter(p => p.id >= from).map(p => {
    const m = Number(p.id.slice(5)) - 1;
    const year = p.id.startsWith("2025") ? 1.04 : 1;
    if (activityTypeId === "refrigerant") {
      // Topped up every third month; the months between are a real "nothing used", not missing.
      const topUp = m % 3 === 0;
      return record(p.id, [topUp ? version(p.id, Math.max(1, Math.round(seed.oct * noise(p.id + asset.id) * 1.5))) : version(p.id, 0, { nothingUsed: true, evidence: undefined })]);
    }
    const season = seasonal(activityTypeId) ? SEASON[m] : 1;
    return record(p.id, [version(p.id, round(sepValue * season * year * noise(p.id + asset.id)))]);
  });

  const sep = "2026-09" >= from ? [record("2026-09", [version("2026-09", sepValue, seed.noSeptemberEvidence ? { evidence: undefined } : {})])] : [];
  const oct = "2026-10" >= from ? [record("2026-10", seed.octCorrection
    ? [version("2026-10", seed.octCorrection.from), version("2026-10", seed.oct, { reason: seed.octCorrection.reason, on: seed.octCorrection.on, at: seed.octCorrection.at })]
    : [version("2026-10", seed.oct)])] : [];
  const nov = seed.nov === undefined ? [] : [record("2026-11", [version("2026-11", seed.nov, seed.novEstimated
    ? { basis: "estimated", evidence: undefined, note: "Estimated from floor area (14,000 m² × 2.0 kWh/m²). Replace with the Kahramaa bill when it arrives.", by: "Omar Haddad" }
    : {})])];
  return [...history, ...sep, ...oct, ...nov];
}

export const activityRecords: ActivityRecord[] = seeds.flatMap(build);

/** The current version of a record (the last one). */
export const currentVersion = (r: ActivityRecord) => r.versions[r.versions.length - 1];
