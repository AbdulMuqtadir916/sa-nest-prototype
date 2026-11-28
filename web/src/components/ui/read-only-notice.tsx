"use client";

/*
 * ReadOnlyNotice: one banner per page when something can't be changed, saying why and who can change it
 * (DESIGN.md §7). Covers organisation states and closed periods. Built on Arc Alert.
 */
import { Alert } from "@/components/arc/alert/alert";

export type ReadOnlyReason = "awaiting-plan" | "suspended" | "plan-expired" | "period-closed" | "view-only";

const COPY: Record<ReadOnlyReason, { tone: "info" | "warning"; title: string; body: string }> = {
  "awaiting-plan": { tone: "info", title: "Waiting for SA-NEST to activate your plan", body: "You can edit the organisation profile. Facilities, people and data unlock once the plan is applied." },
  suspended: { tone: "warning", title: "This organisation's plan is stopped", body: "You can view and export everything. Contact SA-NEST to restart the plan." },
  "plan-expired": { tone: "warning", title: "This organisation's plan has ended", body: "Everything is read-only. You can still sign in, view and export." },
  "period-closed": { tone: "info", title: "This month is closed", body: "Its data is read-only. An Org Admin can reopen it, with a reason." },
  "view-only": { tone: "info", title: "You have view-only access", body: "Ask your Org Admin if you need to change something here." },
};

export function ReadOnlyNotice({ reason, children }: { reason: ReadOnlyReason; children?: React.ReactNode }) {
  const c = COPY[reason];
  return <Alert tone={c.tone} title={c.title}>{children ?? c.body}</Alert>;
}
