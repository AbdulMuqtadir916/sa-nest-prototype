/*
 * MOCK: activity records for the last three months, every version kept (PRODUCT.md §5 "Data").
 * November 2026 is open; October and September are closed. Missing values simply have no record (missing ≠ zero).
 * Invented demo values.
 */
import type { ActivityRecord, ActivityTypeId, Period, RecordVersion } from "@/types/domain";
import { activityTypes } from "./activity-types";
import { assets } from "./assets";

export const recordPeriods: Period[] = [
  { id: "2026-11", label: "November 2026", closed: false },
  { id: "2026-10", label: "October 2026", closed: true },
  { id: "2026-09", label: "September 2026", closed: true },
];
export const currentPeriodId = recordPeriods[0].id;
export const periodLabel = (id: string) => recordPeriods.find(p => p.id === id)?.label ?? id;

const ENTERED_BY: Record<string, string> = { f1: "Yusuf Ali", f2: "Priya Menon", f3: "Omar Haddad", org: "Omar Haddad" };
const EVIDENCE: Record<ActivityTypeId, string> = {
  "stationary-fuel": "fuel-delivery", vehicle: "fuel-card", gas: "gas-invoice", refrigerant: "service-report",
  electricity: "kahramaa-bill", cooling: "cooling-invoice", heat: "heat-invoice",
};
const SHORT: Record<string, string> = { "2026-11": "nov", "2026-10": "oct", "2026-09": "sep" };
const ENTERED_ON: Record<string, string> = { "2026-11": "26 Nov 2026", "2026-10": "4 Nov 2026", "2026-09": "3 Oct 2026" };
/** Doha time (UTC+3) for the timeline. */
const ENTERED_AT: Record<string, string> = { "2026-11": "2026-11-26T09:40:00+03:00", "2026-10": "2026-11-04T10:15:00+03:00", "2026-09": "2026-10-03T11:05:00+03:00" };

/**
 * One row per asset: October's value (September is 4% lower), and November's value if it's in yet.
 * `extra` adds later versions or marks an estimate.
 */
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

  { assetId: "a-org-van", oct: 260, nov: 240 },
  { assetId: "a-org-truck1", oct: 1240, unit: "km" },
  { assetId: "a-org-truck2", oct: 310, nov: 330 },
];

function build(seed: Seed): ActivityRecord[] {
  const asset = assets.find(a => a.id === seed.assetId);
  if (!asset) return [];
  const activityTypeId = asset.uses[0];
  const type = activityTypes[activityTypeId];
  const unit = seed.unit ?? asset.defaultUnit ?? type.units[0].unit;
  const by = ENTERED_BY[asset.facilityId] ?? "Omar Haddad";
  const version = (period: string, value: number, more: Partial<RecordVersion> = {}): RecordVersion => ({
    value, unit, basis: "actual", evidence: `${EVIDENCE[activityTypeId]}-${SHORT[period]}.pdf`, by, on: ENTERED_ON[period], at: ENTERED_AT[period], ...more,
  });
  const record = (period: string, versions: RecordVersion[]): ActivityRecord => ({
    id: `r-${asset.id}-${period}`, facilityId: asset.facilityId, assetId: asset.id, activityTypeId, period, versions,
  });

  const sep = record("2026-09", [version("2026-09", Math.round(seed.oct * 0.96), seed.noSeptemberEvidence ? { evidence: undefined } : {})]);
  const oct = record("2026-10", seed.octCorrection
    ? [version("2026-10", seed.octCorrection.from), version("2026-10", seed.oct, { reason: seed.octCorrection.reason, on: seed.octCorrection.on, at: seed.octCorrection.at })]
    : [version("2026-10", seed.oct)]);
  const nov = seed.nov === undefined ? [] : [record("2026-11", [version("2026-11", seed.nov, seed.novEstimated
    ? { basis: "estimated", evidence: undefined, note: "Estimated from floor area (14,000 m² × 2.0 kWh/m²). Replace with the Kahramaa bill when it arrives.", by: "Omar Haddad" }
    : {})])];
  return [sep, oct, ...nov];
}

export const activityRecords: ActivityRecord[] = seeds.flatMap(build);

/** The current version of a record (the last one). */
export const currentVersion = (r: ActivityRecord) => r.versions[r.versions.length - 1];
