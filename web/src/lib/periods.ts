"use client";

/*
 * Reporting months: open or closed (PRODUCT.md §5). A closed month is read-only for everyone until the Org Admin
 * reopens it, with a reason; every close and reopen is kept (the ledger). Starts from src/mock/records.ts.
 * A backend replaces this with real reads and writes.
 */
import { useSyncExternalStore } from "react";
import { periodEvents as eventSeed, recordPeriods } from "@/mock";
import type { Period, PeriodEvent, User } from "@/types/domain";
import { can } from "./roles";

let periods: Period[] = recordPeriods;
let events: PeriodEvent[] = eventSeed;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const notify = () => listeners.forEach(l => l());
const today = () => new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** Current months, newest first. Not a hook: safe in event handlers and pure functions. */
export const getPeriods = () => periods;
export const usePeriods = (): Period[] => useSyncExternalStore(subscribe, () => periods, () => periods);
export const usePeriodEvents = (): PeriodEvent[] => useSyncExternalStore(subscribe, () => events, () => events);

type Result = { ok: true } | { ok: false; error: string };

export function closePeriod(user: User, periodId: string, note?: string): Result {
  if (!can(user, "facility.manage")) return { ok: false, error: "Only an Org Admin can close a month." };
  periods = periods.map(p => (p.id === periodId ? { ...p, closed: true } : p));
  events = [{ periodId, action: "closed", by: user.name, on: today(), reason: note?.trim() || undefined }, ...events];
  notify();
  return { ok: true };
}

export function reopenPeriod(user: User, periodId: string, reason: string): Result {
  if (!can(user, "facility.manage")) return { ok: false, error: "Only an Org Admin can reopen a month." };
  if (!reason.trim()) return { ok: false, error: "Say why it needs reopening. It's kept in the history." };
  periods = periods.map(p => (p.id === periodId ? { ...p, closed: false } : p));
  events = [{ periodId, action: "reopened", by: user.name, on: today(), reason: reason.trim() }, ...events];
  notify();
  return { ok: true };
}
