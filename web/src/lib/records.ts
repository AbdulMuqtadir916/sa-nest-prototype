"use client";

/*
 * Mock records store: every activity record and all its versions, starting from src/mock/records.ts.
 * In memory only (a refresh resets it). Replaces src/lib/entries.ts.
 * Rules (PRODUCT.md §5): data counts when saved; a change adds a version with a reason, the old one is kept;
 * a closed period is read-only; missing = no record (never 0).
 * A backend replaces saveRecord() with a write and useRecords() with a read.
 */
import { useSyncExternalStore } from "react";
import { activityRecords, currentVersion } from "@/mock";
import { getPeriods } from "./periods";
import type { ActivityRecord, ActivityTypeId, RecordVersion } from "@/types/domain";

let store: ActivityRecord[] = activityRecords;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

export function useRecords(): ActivityRecord[] {
  return useSyncExternalStore(subscribe, () => store, () => store);
}

export { currentVersion };

/** Today, as records show it ("28 Nov 2026"). */
export const todayLabel = () => new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export interface SaveRecordInput {
  facilityId: string;
  assetId: string;
  activityTypeId: ActivityTypeId;
  /** "YYYY-MM" */
  period: string;
  version: Omit<RecordVersion, "on"> & { on?: string };
}

export type SaveResult = { ok: true; record: ActivityRecord } | { ok: false; error: string };

/** Add a record, or a new version of an existing one. */
export function saveRecord(input: SaveRecordInput): SaveResult {
  const period = getPeriods().find(p => p.id === input.period);
  if (period?.closed) return { ok: false, error: `${period.label} is closed. Ask your Org Admin to reopen it.` };

  const existing = store.find(r => r.assetId === input.assetId && r.activityTypeId === input.activityTypeId && r.period === input.period);
  // A correction keeps the evidence already attached unless new evidence comes with it.
  const previous = existing ? currentVersion(existing) : undefined;
  const version: RecordVersion = { ...input.version, evidence: input.version.evidence ?? previous?.evidence, on: input.version.on ?? todayLabel(), at: new Date().toISOString() };
  if (existing && !version.reason?.trim()) return { ok: false, error: "Say why the value changed. The old value is kept in the history." };

  const record: ActivityRecord = existing
    ? { ...existing, versions: [...existing.versions, version] }
    : { id: `r-${input.assetId}-${input.period}-${Date.now()}`, facilityId: input.facilityId, assetId: input.assetId, activityTypeId: input.activityTypeId, period: input.period, versions: [version] };
  store = existing ? store.map(r => (r === existing ? record : r)) : [...store, record];
  listeners.forEach(l => l());
  return { ok: true, record };
}
