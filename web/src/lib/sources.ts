"use client";

/*
 * Sources and tasks: what each facility needs data for in a month, worked out from the two stores.
 *   emission source = an asset + one thing it uses (PRODUCT.md §7)
 *   tasks           = per scope: needs data · done · not applicable  (the Persefoni-style to-do, our monthly version)
 *   progress        = done of expected, tCO₂e so far (estimates count, PRODUCT.md §5)
 * Pure functions plus hooks, so a backend can compute the same thing server-side later.
 */
import { useMemo } from "react";
import { activityOrder, activityTypes, findFactor, recordPeriods } from "@/mock";
import { getPeriods } from "./periods";
import type { ActivityRecord, ActivityType, ActivityTypeId, Asset, NotApplicable, Period, RecordVersion, Scope, VehicleKind, SupplierKind } from "@/types/domain";
import { useAssets, useNotApplicable } from "./assets";
import { currentVersion, useRecords } from "./records";

export interface Source {
  /** Stable id: the asset id (or "asset.activity" when one asset uses several things); "na-…" for not applicable. */
  id: string;
  facilityId: string;
  activityTypeId: ActivityTypeId;
  type: ActivityType;
  scope: Scope;
  /** Display name: the asset, with its refrigerant if it has one. */
  name: string;
  /** Plate, equipment ID or meter number. */
  code?: string;
  asset?: Asset;
  /** Unit for this month: the record's if saved, else the asset's usual one, else the activity's default. */
  unit: string;
  /** kgCO₂e per unit, and the factor set it comes from. */
  factor: number;
  factorSet?: string;
  /** Last month's current value (0 when there was none), and the unit it was entered in. */
  lastMonth: number;
  lastUnit?: string;
  /** This month's record, if any. */
  record?: ActivityRecord;
  current?: RecordVersion;
  /** Reason, when the category doesn't apply here. */
  notApplicable?: string;
  /** The asset was archived: no longer asks for data, but its records stay in the history. */
  archived?: boolean;
}

export interface Progress { done: number; total: number; tonnes: number; missing: Source[]; estimated: number }

/** The reporting period for a navigation label ("November 2026"); unknown labels (year to date) use the open month. */
export function periodFor(label: string): Period {
  const periods = getPeriods();
  // A month label, or a range such as "FY 2026 (year to date)" which shows the latest month.
  return periods.find(p => p.label === label) ?? periods[0];
}
const previousOf = (periodId: string) => recordPeriods[recordPeriods.findIndex(p => p.id === periodId) + 1]?.id;

export const tonnesOf = (s: Source, v: RecordVersion | undefined = s.current) => (v ? (v.value * factorFor(s, v.unit)) / 1000 : 0);

/** Factor for a source in a unit (a vehicle can switch between litres and km). */
export function factorFor(s: Pick<Source, "activityTypeId" | "asset" | "unit" | "factor">, unit: string): number {
  if (unit === s.unit) return s.factor;
  const a = s.asset;
  return findFactor(s.activityTypeId, unit, { fuel: a?.fuel, refrigerant: a?.refrigerant, vehicleKind: a?.type === "vehicle" ? (a.kind as VehicleKind) : undefined, supplierKind: a?.type === "supplier" ? (a.kind as SupplierKind) : undefined })?.value ?? 0;
}

export function buildSources(assets: Asset[], records: ActivityRecord[], na: NotApplicable[], facilityId: string, periodId: string, includeArchived = false): Source[] {
  const prev = previousOf(periodId);
  return activityOrder.flatMap(typeId => {
    const type = activityTypes[typeId];
    const skip = na.find(n => n.facilityId === facilityId && n.activityTypeId === typeId);
    if (skip) return [{ id: `na-${facilityId}-${typeId}`, facilityId, activityTypeId: typeId, type, scope: type.scope, name: type.label, unit: "", factor: 0, lastMonth: 0, notApplicable: skip.reason }];
    return assets.filter(a => a.facilityId === facilityId && (includeArchived || !a.archived) && a.uses.includes(typeId)).map((asset): Source => {
      const find = (p?: string) => (p ? records.find(r => r.assetId === asset.id && r.activityTypeId === typeId && r.period === p) : undefined);
      const record = find(periodId);
      const last = find(prev);
      const current = record ? currentVersion(record) : undefined;
      const unit = current?.unit ?? asset.defaultUnit ?? (last ? currentVersion(last).unit : type.units[0].unit);
      const factor = findFactor(typeId, unit, { fuel: asset.fuel, refrigerant: asset.refrigerant, vehicleKind: asset.type === "vehicle" ? (asset.kind as VehicleKind) : undefined, supplierKind: asset.type === "supplier" ? (asset.kind as SupplierKind) : undefined });
      return {
        id: asset.uses.length > 1 ? `${asset.id}.${typeId}` : asset.id,
        facilityId, activityTypeId: typeId, type, scope: type.scope,
        name: asset.refrigerant ? `${asset.name} (${asset.refrigerant})` : asset.name,
        code: asset.code, asset, unit, factor: factor?.value ?? 0, factorSet: factor?.set,
        lastMonth: last ? currentVersion(last).value : 0, lastUnit: last ? currentVersion(last).unit : undefined, record, current, archived: asset.archived || undefined,
      };
    });
  });
}

/** Sources that count toward completeness (not applicable ones don't). */
export const countable = (sources: Source[]) => sources.filter(s => !s.notApplicable);

export function progressOf(sources: Source[]): Progress {
  const counted = countable(sources);
  const done = counted.filter(s => s.current);
  return {
    done: done.length,
    total: counted.length,
    tonnes: done.reduce((sum, s) => sum + tonnesOf(s), 0),
    missing: counted.filter(s => !s.current),
    estimated: done.filter(s => s.current?.basis === "estimated").length,
  };
}

/** The to-do for one scope: needs data (missing first), done, not applicable. */
export function tasksOf(sources: Source[], scope: Scope) {
  const inScope = sources.filter(s => s.scope === scope);
  return {
    needsData: inScope.filter(s => !s.notApplicable && !s.current),
    done: inScope.filter(s => !s.notApplicable && s.current),
    notApplicable: inScope.filter(s => s.notApplicable),
  };
}

/** Every record for a facility and scope, newest month first (for "Data already added"). */
export function recordsOf(records: ActivityRecord[], facilityId: string, scope: Scope) {
  return records
    .filter(r => r.facilityId === facilityId && activityTypes[r.activityTypeId].scope === scope)
    .sort((a, b) => b.period.localeCompare(a.period));
}

/** Sources for one facility and month, live from the stores. */
export function useSources(facilityId: string | undefined, periodId: string, { includeArchived = false } = {}): Source[] {
  const assets = useAssets();
  const records = useRecords();
  const na = useNotApplicable();
  return useMemo(() => (facilityId ? buildSources(assets, records, na, facilityId, periodId, includeArchived) : []), [assets, records, na, facilityId, periodId, includeArchived]);
}

/** Sources for several facilities at once (facility pickers, Org Admin overviews). */
export function useSourcesByFacility(facilityIds: string[], periodId: string): Record<string, Source[]> {
  const assets = useAssets();
  const records = useRecords();
  const na = useNotApplicable();
  const key = facilityIds.join(",");
  return useMemo(
    () => Object.fromEntries(key.split(",").filter(Boolean).map(id => [id, buildSources(assets, records, na, id, periodId)])),
    [assets, records, na, key, periodId],
  );
}
