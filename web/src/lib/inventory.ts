"use client";

/*
 * Inventory for a report: any set of facilities over any run of months, from the records store, so a generated report
 * agrees with Home, Emissions and Reports. Adds what standards ask for beyond tCO₂e: energy (GJ), water (m³), waste
 * (t), intensity (per m²), the same months a year earlier, and how complete the data is.
 * Energy conversions are demo values like the emission factors (mock/factors.ts).
 */
import { useMemo } from "react";
import { FACTOR_SET, activityTypes } from "@/mock";
import type { ActivityRecord, Asset, Facility } from "@/types/domain";
import { recordTonnes } from "./analytics";
import { useAssets } from "./assets";
import { currentVersion, useRecords } from "./records";

/** GJ per unit entered (demo values). Vehicle kilometres and refrigerant aren't energy. */
const GJ: Record<string, number> = { "diesel:L": 0.0386, "petrol:L": 0.0342, "lpg:kg": 0.0473, "natural-gas:m³": 0.0383, "cng:kg": 0.0482, "electricity:kWh": 0.0036, "cooling:TRh": 0.01266, "heat:kWh": 0.0036 };

export interface ReportPeriod { id: string; label: string; months: string[]; closed: boolean }

export interface Inventory {
  facilities: Facility[];
  months: string[];
  scope1: number; scope2: number; scope3: number; total: number;
  /** Scope 3 by GHG Protocol category number. */
  s3: Record<number, number>;
  energyGJ: number; gridGJ: number;
  waterM3: number; wasteT: number; clinicalWasteT: number;
  areaM2: number;
  /** The same months a year earlier, for the same facilities. */
  previous: { total: number; scope12: number; hasData: boolean };
  /** Monthly values expected (every source, every month it existed) and received; estimates among them. */
  expected: number; received: number; estimated: number;
  factorSet: string;
}

const prevYear = (m: string) => `${Number(m.slice(0, 4)) - 1}${m.slice(4)}`;

export function useInventory(facilities: Facility[], months: string[]): Inventory {
  const assets = useAssets();
  const records = useRecords();
  const key = facilities.map(f => f.id).join(",") + "|" + months.join(",");
  return useMemo(() => {
    const ids = new Set(facilities.map(f => f.id));
    const monthSet = new Set(months);
    const byId = new Map(assets.map(a => [a.id, a]));
    const mine = records.filter(r => ids.has(r.facilityId));
    const now = mine.filter(r => monthSet.has(r.period));
    const t = (list: ActivityRecord[]) => list.reduce((s, r) => s + recordTonnes(r, byId.get(r.assetId)), 0);
    const ofScope = (n: number) => now.filter(r => activityTypes[r.activityTypeId].scope === n);

    const s3: Record<number, number> = {};
    for (const r of ofScope(3)) {
      const c = activityTypes[r.activityTypeId].scope3Category ?? 0;
      s3[c] = (s3[c] ?? 0) + recordTonnes(r, byId.get(r.assetId));
    }

    let energyGJ = 0, gridGJ = 0, waterM3 = 0, wasteT = 0, clinicalWasteT = 0, estimated = 0;
    for (const r of now) {
      const v = currentVersion(r);
      const a = byId.get(r.assetId) as Asset | undefined;
      if (v.basis === "estimated") estimated++;
      if (!a || !v.value) continue;
      const fuelKey = r.activityTypeId === "electricity" || r.activityTypeId === "cooling" || r.activityTypeId === "heat" ? `${r.activityTypeId}:${v.unit}` : `${a.fuel}:${v.unit}`;
      const gj = (GJ[fuelKey] ?? 0) * v.value;
      energyGJ += gj;
      if (r.activityTypeId === "electricity") gridGJ += gj;
      if (r.activityTypeId === "water") waterM3 += v.value;
      if (r.activityTypeId === "waste") { wasteT += v.value; if (a.kind === "waste-incineration") clinicalWasteT += v.value; }
    }

    // Completeness: every source, every month from when it was added (archived ones stop asking).
    const added = (a: Asset) => { const [, mon, y] = a.addedOn.split(" "); return `${y}-${String(["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].indexOf(mon) + 1).padStart(2, "0")}`; };
    let expected = 0, received = 0;
    for (const a of assets.filter(x => ids.has(x.facilityId) && !x.archived)) {
      for (const m of months) {
        if (m < added(a)) continue;
        for (const use of a.uses) {
          expected++;
          if (now.some(r => r.assetId === a.id && r.activityTypeId === use && r.period === m)) received++;
        }
      }
    }

    const prevMonths = new Set(months.map(prevYear));
    const before = mine.filter(r => prevMonths.has(r.period));
    const scope1 = t(ofScope(1)), scope2 = t(ofScope(2)), scope3 = t(ofScope(3));
    return {
      facilities, months, scope1, scope2, scope3, total: scope1 + scope2 + scope3, s3,
      energyGJ, gridGJ, waterM3, wasteT, clinicalWasteT,
      areaM2: facilities.reduce((s, f) => s + (f.areaM2 || 0), 0),
      previous: { total: t(before), scope12: t(before.filter(r => activityTypes[r.activityTypeId].scope !== 3)), hasData: before.length > 0 },
      expected, received, estimated, factorSet: FACTOR_SET,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assets, records, key]);
}
