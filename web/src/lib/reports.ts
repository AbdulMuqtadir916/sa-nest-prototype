"use client";

/*
 * Saved reports (PRODUCT.md §7 "Report snapshot"): a dated copy of an inventory for the organisation or one facility.
 * The figures are frozen when saved, so a later correction never changes a report someone already sent; save a new one.
 * Org Admins save; CXOs view and download (PRODUCT.md §4). Starts from src/mock/emissions.ts.
 */
import { useSyncExternalStore } from "react";
import { reports as seed } from "@/mock";
import type { ReportSnapshot, User } from "@/types/domain";
import type { EmissionsSummary } from "./analytics";
import { can } from "./roles";

let store: ReportSnapshot[] = seed;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/** Newest first. */
export const useReports = (): ReportSnapshot[] => useSyncExternalStore(subscribe, () => store, () => store);

export function saveReport(user: User, summary: EmissionsSummary, scope: { orgId?: string; facilityId?: string; label: string }, closed: boolean): { ok: true; report: ReportSnapshot } | { ok: false; error: string } {
  if (!can(user, "facility.manage")) return { ok: false, error: "Only an Org Admin can save reports." };
  const report: ReportSnapshot = {
    id: `rep-${scope.facilityId ?? "org"}-${summary.periodId}-${Date.now()}`,
    name: scope.facilityId ? `${scope.label} · ${summary.periodLabel}` : `${scope.label} · ${summary.periodLabel} inventory`,
    scope: scope.facilityId ? "facility" : "organisation", orgId: scope.orgId, facilityId: scope.facilityId, scopeLabel: scope.label,
    periodId: summary.periodId, periodLabel: summary.periodLabel,
    saved: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }), savedBy: user.name,
    status: closed ? "Closed period" : "Open period (draft)",
    tonnes: Math.round(summary.tonnes * 10) / 10, scope1: Math.round(summary.scope1 * 10) / 10, scope2: Math.round(summary.scope2 * 10) / 10, scope3: Math.round(summary.scope3 * 10) / 10,
    coverage: summary.coverage, estimated: summary.estimated,
  };
  store = [report, ...store];
  listeners.forEach(l => l());
  return { ok: true, report };
}
