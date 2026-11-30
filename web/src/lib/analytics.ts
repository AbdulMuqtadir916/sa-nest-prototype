"use client";

/*
 * Analytics: every emissions number on Home, Emissions and Reports, calculated from the records store.
 * One source of truth, so Home, the facility page and Emissions can never disagree.
 *   tCO₂e of a record   = current value × factor (asset's fuel / refrigerant / vehicle kind, record's unit) ÷ 1000
 *   coverage            = sources with a value ÷ sources expected (not applicable ones don't count; estimates count)
 *   tonnes              = Scope 1 + Scope 2 + Scope 3 (each also given on its own; Scope 3 is the value chain, **Needs PO**)
 *   series              = monthly Scope 1 / 2 / 3, the open month marked incomplete (never drawn as a drop)
 * A backend would serve these as aggregates; the shapes are what screens need.
 */
import { useMemo } from "react";
import { activityTypes, findFactor, periodShort } from "@/mock";
import { useFacilities } from "./people";
import type { ActivityRecord, ActivityTypeId, Asset, Facility, MonthlyEmissions, Scope, SupplierKind, VehicleKind } from "@/types/domain";
import { useAssets } from "./assets";
import { currentVersion, useRecords } from "./records";
import { usePeriods } from "./periods";
import { periodFor, progressOf, useSourcesByFacility, type Progress } from "./sources";

export function recordTonnes(record: ActivityRecord, asset: Asset | undefined): number {
  const v = currentVersion(record);
  if (!asset || !v.value) return 0;
  const f = findFactor(record.activityTypeId, v.unit, { fuel: asset.fuel, refrigerant: asset.refrigerant, vehicleKind: asset.type === "vehicle" ? (asset.kind as VehicleKind) : undefined, supplierKind: asset.type === "supplier" ? (asset.kind as SupplierKind) : undefined });
  return (v.value * (f?.value ?? 0)) / 1000;
}

export interface FacilityStats extends Progress { facility: Facility }
export interface ActivityStats { activityTypeId: ActivityTypeId; scope: Scope; tonnes: number }
export interface EmissionsSummary {
  periodId: string;
  periodLabel: string;
  /** This period. */
  tonnes: number;
  scope1: number;
  scope2: number;
  /** Value chain: water, purchases, waste, business travel. */
  scope3: number;
  done: number;
  total: number;
  estimated: number;
  coverage: number;
  byFacility: FacilityStats[];
  byActivity: ActivityStats[];
  /** 12 months ending with this period, oldest first. */
  series: MonthlyEmissions[];
  /** Financial year (calendar year) to date, and the same months a year earlier. */
  ytd: number;
  ytdPrevious: number;
  /** Like-for-like change (closed months, assets reporting in both years): "+4.1%" or "−2.0%". */
  ytdChange?: string;
  /** Change against the previous month, as "+5.2%". */
  monthChange?: string;
}

const pct = (now: number, before: number) => {
  if (!before) return undefined;
  const p = ((now - before) / before) * 100;
  return `${p >= 0 ? "+" : "−"}${Math.abs(p).toFixed(1)}%`;
};

/** Emissions for a set of facilities in one period (a month label, or a range such as the financial year). */
export function useEmissions(facilityIds: string[], period: string): EmissionsSummary {
  const assets = useAssets();
  const records = useRecords();
  const periods = usePeriods();
  const allFacilities = useFacilities();
  const p = periodFor(period);
  const key = facilityIds.join(",");
  const byFacilitySources = useSourcesByFacility(facilityIds, p.id);

  return useMemo(() => {
    const ids = key.split(",").filter(Boolean);
    const assetById = new Map(assets.map(a => [a.id, a]));
    const mine = records.filter(r => ids.includes(r.facilityId));
    const tonnesBy = (filter: (r: ActivityRecord) => boolean) => mine.filter(filter).reduce((sum, r) => sum + recordTonnes(r, assetById.get(r.assetId)), 0);
    const inPeriod = (id: string) => (r: ActivityRecord) => r.period === id;

    const byFacility = ids.map(id => ({ facility: allFacilities.find(f => f.id === id)!, ...progressOf(byFacilitySources[id] ?? []) })).filter(f => f.facility);
    const done = byFacility.reduce((s, f) => s + f.done, 0);
    const total = byFacility.reduce((s, f) => s + f.total, 0);
    const scope1 = tonnesBy(r => r.period === p.id && activityTypes[r.activityTypeId].scope === 1);
    const scope2 = tonnesBy(r => r.period === p.id && activityTypes[r.activityTypeId].scope === 2);
    const scope3 = tonnesBy(r => r.period === p.id && activityTypes[r.activityTypeId].scope === 3);

    const byActivity = (Object.keys(activityTypes) as ActivityTypeId[])
      .map(id => ({ activityTypeId: id, scope: activityTypes[id].scope, tonnes: tonnesBy(r => r.period === p.id && r.activityTypeId === id) }))
      .filter(a => a.tonnes > 0).sort((a, b) => b.tonnes - a.tonnes);

    const at = periods.findIndex(x => x.id === p.id);
    const window = periods.slice(at, at + 12).reverse();
    const series: MonthlyEmissions[] = window.map(w => ({
      month: periodShort(w.id),
      // Unrounded: the chart rounds the total once, so it matches every other screen.
      scope1: tonnesBy(r => r.period === w.id && activityTypes[r.activityTypeId].scope === 1),
      scope2: tonnesBy(r => r.period === w.id && activityTypes[r.activityTypeId].scope === 2),
      scope3: tonnesBy(r => r.period === w.id && activityTypes[r.activityTypeId].scope === 3),
      incomplete: !w.closed,
    }));

    const year = p.id.slice(0, 4), month = p.id.slice(5);
    const ytd = tonnesBy(r => r.period.startsWith(year) && r.period.slice(5) <= month);
    // Like-for-like year on year: closed months only (an open month isn't finished), and only assets that reported in
    // January of both years (a facility or vehicle added this year would otherwise look like growth).
    const prevYear = String(Number(year) - 1);
    const lastClosed = periods.slice(at).find(x => x.closed && x.id.startsWith(year))?.id.slice(5);
    const inBoth = new Set(mine.filter(r => r.period === `${prevYear}-01`).map(r => r.assetId).filter(id => mine.some(r => r.assetId === id && r.period === `${year}-01`)));
    const comparable = (y: string) => (r: ActivityRecord) => inBoth.has(r.assetId) && r.period.startsWith(y) && !!lastClosed && r.period.slice(5) <= lastClosed;
    const ytdLike = tonnesBy(comparable(year));
    const ytdPrevious = tonnesBy(comparable(prevYear));
    const previousMonth = periods[at + 1]?.id;
    const tonnes = scope1 + scope2 + scope3;
    // A month still being collected isn't a drop: only compare months that are complete.
    const complete = total > 0 && done === total;

    return {
      periodId: p.id, periodLabel: p.label, tonnes, scope1, scope2, scope3, done, total,
      estimated: byFacility.reduce((s, f) => s + f.estimated, 0),
      coverage: total ? Math.round((done / total) * 100) : 0,
      byFacility, byActivity, series, ytd, ytdPrevious, ytdChange: pct(ytdLike, ytdPrevious),
      monthChange: previousMonth && complete ? pct(tonnes, tonnesBy(inPeriod(previousMonth))) : undefined,
    };
  }, [assets, records, periods, allFacilities, key, p.id, p.label, byFacilitySources]);
}
