"use client";

/*
 * SA-NEST console store (Platform Admin): customer organisations' plans and status. Never their data
 * (PRODUCT.md §4: the Platform Admin never sees organisation data). Starts from src/mock/organisations.ts.
 */
import { useSyncExternalStore } from "react";
import { customerOrgs, planTiers } from "@/mock";
import type { CustomerOrg, OrgStatus, User } from "@/types/domain";
import { answerRequest } from "./people";

let customers: CustomerOrg[] = customerOrgs;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const notify = () => listeners.forEach(l => l());
export const useCustomers = (): CustomerOrg[] => useSyncExternalStore(subscribe, () => customers, () => customers);

type Result = { ok: true; message: string } | { ok: false; error: string };
const isStaff = (u: User) => u.role === "platform-admin";

/** Apply or change a plan. Lowering a limit never deletes anything: the organisation just can't add more. */
export function applyPlan(user: User, org: string, tier: string): Result {
  if (!isStaff(user)) return { ok: false, error: "Only SA-NEST staff change plans." };
  const plan = planTiers.find(p => p.name === tier); if (!plan) return { ok: false, error: "Choose a plan." };
  customers = customers.map(c => {
    if (c.name !== org) return c;
    const used = Number(c.facilities.split(" of ")[0]) || 0;
    return { ...c, plan: plan.name, status: c.status === "Awaiting plan" || c.status === "Expired" ? "Active" : c.status, facilities: `${used} of ${plan.facilities}`, ends: c.ends === "—" ? "28 Nov 2027" : c.ends };
  });
  notify();
  return { ok: true, message: `${org} is on ${plan.name}. It applies straight away; nothing was removed.` };
}

export function setOrgStatus(user: User, org: string, status: Extract<OrgStatus, "Active" | "Suspended">, reason: string): Result {
  if (!isStaff(user)) return { ok: false, error: "Only SA-NEST staff stop or restart plans." };
  if (status === "Suspended" && !reason.trim()) return { ok: false, error: "Say why the plan is stopped. The organisation's Org Admins see it." };
  customers = customers.map(c => (c.name === org ? { ...c, status } : c)); notify();
  return { ok: true, message: status === "Suspended" ? `${org}'s plan is stopped. They can view and export, not change anything.` : `${org}'s plan is running again.` };
}

/** Approve an upgrade request; for a facilities request, move the organisation to the plan that fits. */
export function approveRequest(user: User, id: string, org: string, what: string): Result {
  if (!isStaff(user)) return { ok: false, error: "Only SA-NEST staff answer requests." };
  answerRequest(id, "approved");
  const wanted = Number(what.match(/→\s*(\d+)/)?.[1]);
  const tier = wanted ? planTiers.find(p => p.facilities >= wanted) : undefined;
  if (tier) applyPlan(user, org, tier.name);
  return { ok: true, message: `Approved.${tier ? ` ${org} moved to ${tier.name} (${tier.facilities} facilities).` : ""} The Org Admin is notified.` };
}
export function declineRequest(user: User, id: string): Result {
  if (!isStaff(user)) return { ok: false, error: "Only SA-NEST staff answer requests." };
  answerRequest(id, "declined");
  return { ok: true, message: "Declined. The Org Admin is notified." };
}
