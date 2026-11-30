"use client";

/*
 * Organisations the Org Admin runs (Organisations tab), and which one the app is showing.
 * Starts from src/mock/organisations.ts. Rules (**Needs PO**):
 *   · An Org Admin runs up to 10 organisations; each holds up to 10 facilities (archived ones don't count).
 *   · "All organisations" consolidates every organisation's data: Home, Emissions and Reports follow the choice.
 *   · Only the Org Admin adds organisations and facilities.
 */
import { useSyncExternalStore } from "react";
import { accountLimits, organisations as orgSeed } from "@/mock";
import type { Facility, Organisation, User } from "@/types/domain";
import { activeFacilities, useFacilities } from "./people";
import { ORG_WIDE, can } from "./roles";

export const ALL_ORGS = "all";
export const LIMITS = accountLimits;

let orgs: Organisation[] = orgSeed;
let scope = orgSeed[0]?.id ?? ALL_ORGS;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const notify = () => listeners.forEach(l => l());

export const useOrganisations = (): Organisation[] => useSyncExternalStore(subscribe, () => orgs, () => orgs);
export const getOrganisations = () => orgs;
export const findOrg = (id: string) => orgs.find(o => o.id === id);

/** The organisation the app is showing: an organisation id, or ALL_ORGS for everything consolidated. */
export const useOrgScope = (): string => useSyncExternalStore(subscribe, () => scope, () => scope);
export function setOrgScope(id: string) { if (id !== scope) { scope = id; notify(); } }

/** A facility's organisation (Organisation-wide belongs to the first one, Qatar Hotel Group). */
export const orgOf = (f: Facility) => f.orgId;

/** Facilities in use for the organisation being shown (all organisations when consolidated). */
export function useScopedFacilities(): Facility[] {
  const all = activeFacilities(useFacilities());
  const s = useOrgScope();
  return s === ALL_ORGS ? all : all.filter(f => f.orgId === s);
}

/** Facilities of one organisation, counted against its limit (not Organisation-wide, not archived). */
export const sitesIn = (fs: Facility[], orgId: string) => fs.filter(f => f.orgId === orgId && f.id !== ORG_WIDE && !f.archived);

const initials = (name: string) => name.split(/\s+/).filter(w => /^[A-Za-z]/.test(w)).slice(0, 2).map(w => w[0].toUpperCase()).join("") || "OR";
const today = () => new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function addOrganisation(user: User, input: { name: string; sector: string; country: string }): { ok: true; org: Organisation; message: string } | { ok: false; error: string } {
  if (!can(user, "facility.manage")) return { ok: false, error: "Only an Org Admin can add organisations." };
  const name = input.name.trim();
  if (!name) return { ok: false, error: "Enter the organisation's name." };
  if (orgs.some(o => o.name.toLowerCase() === name.toLowerCase())) return { ok: false, error: `${name} is already here.` };
  if (orgs.length >= LIMITS.organisations) return { ok: false, error: `You can run up to ${LIMITS.organisations} organisations. Ask SA-NEST if you need more.` };
  const org: Organisation = { id: `o-${Date.now()}`, name, mark: initials(name), sector: input.sector.trim() || undefined, country: input.country.trim() || "Qatar", createdOn: today() };
  orgs = [...orgs, org]; notify();
  return { ok: true, org, message: `${name} added. Add its first facility to start collecting data.` };
}
