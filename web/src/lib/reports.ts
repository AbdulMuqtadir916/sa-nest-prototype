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

/** Save a generated report (a standard's structure, any period) to the list. Org Admin only, like any saved report. */
export function saveGeneratedReport(user: User, input: { name: string; framework: string; orgId?: string; facilityId?: string; scopeLabel: string; periodId: string; periodLabel: string; closed: boolean;
  tonnes: number; scope1: number; scope2: number; scope3: number; coverage: number; estimated: number }): { ok: true; report: ReportSnapshot } | { ok: false; error: string } {
  if (!can(user, "facility.manage")) return { ok: false, error: "Only an Org Admin can save reports. You can still download it." };
  const r1 = (n: number) => Math.round(n * 10) / 10;
  const report: ReportSnapshot = {
    id: `rep-gen-${Date.now()}`, name: input.name, framework: input.framework,
    scope: input.facilityId ? "facility" : "organisation", orgId: input.orgId, facilityId: input.facilityId, scopeLabel: input.scopeLabel,
    periodId: input.periodId, periodLabel: input.periodLabel,
    saved: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }), savedBy: user.name,
    status: input.closed ? "Closed period" : "Open period (draft)",
    tonnes: r1(input.tonnes), scope1: r1(input.scope1), scope2: r1(input.scope2), scope3: r1(input.scope3), coverage: input.coverage, estimated: input.estimated,
  };
  store = [report, ...store];
  listeners.forEach(l => l());
  return { ok: true, report };
}
