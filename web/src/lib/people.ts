"use client";

/*
 * People and facilities stores (Settings, Org Admin only). Starts from src/mock/people.ts and src/mock/facilities.ts.
 * Rules (PRODUCT.md §4–5):
 *   · Only the Org Admin invites, assigns, changes and deactivates people, and adds or archives facilities.
 *   · Each Engineer reports to exactly one Manager. Each organisation keeps at least one active Org Admin.
 *   · A Manager with direct reports can't be deactivated until they are reassigned.
 *   · Plan limits block adding and never delete. Pending invitations count; deactivated people and archived facilities don't.
 *   · Facilities: up to 10 per organisation (accountLimits, **Needs PO**), instead of the plan's facility count.
 *     Engineers count at every facility they're assigned to.
 * A facility's Managers and Engineers are worked out from people, so an assignment shows up everywhere at once.
 */
import { useSyncExternalStore } from "react";
import { accountLimits, facilities as facilitySeed, people as peopleSeed, planTiers } from "@/mock";
import type { Facility, Person, RoleId, User } from "@/types/domain";
import { ORG_WIDE, can } from "./roles";

let people: Person[] = peopleSeed;
let sites: Facility[] = facilitySeed;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const notify = () => listeners.forEach(l => l());
const today = () => new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** Qatar Hotel Group's plan (organisations.ts: Growth). */
export const PLAN = planTiers.find(p => p.name === "Growth")!;
const counts = (p: Person) => p.status !== "deactivated";

/** Facilities with Managers and Engineers worked out from people (invited ones marked). */
function withPeople(list: Facility[], ps: Person[]): Facility[] {
  const name = (p: Person) => (p.status === "active" ? p.name : `${p.name} (invited)`);
  return list.map(f => f.id === ORG_WIDE ? f : {
    ...f,
    managers: ps.filter(p => p.role === "manager" && counts(p) && p.facilityIds.includes(f.id)).map(name),
    engineers: ps.filter(p => p.role === "engineer" && counts(p) && p.facilityIds.includes(f.id)).map(name),
    detail: `${f.address.split(",")[0]} · ${ps.filter(p => counts(p) && p.facilityIds.includes(f.id)).map(p => p.name).join(", ") || "no one assigned"}`,
  });
}
let snapshot = withPeople(sites, people);
const refresh = () => { snapshot = withPeople(sites, people); notify(); };

export const usePeople = (): Person[] => useSyncExternalStore(subscribe, () => people, () => people);
/** Facilities in use (not archived), with their people. */
export const useFacilities = (): Facility[] => useSyncExternalStore(subscribe, () => snapshot, () => snapshot);
/** Including archived ones (Settings). */
export const getFacilities = () => snapshot;
export const findFacilityLive = (id: string) => snapshot.find(f => f.id === id);
export const activeFacilities = (list: Facility[]) => list.filter(f => !f.archived);

export interface Usage { label: string; used: number; limit: number }
const sitesOf = (fs: Facility[], orgId: string) => fs.filter(f => f.orgId === orgId && !f.archived && f.id !== ORG_WIDE);
const PER_ORG = accountLimits.facilitiesPerOrganisation;

export function usageOf(ps: Person[], fs: Facility[], orgId = "o1"): Usage[] {
  const live = ps.filter(counts);
  const engineersMax = Math.max(0, ...fs.filter(f => !f.archived && f.id !== ORG_WIDE).map(f => live.filter(p => p.role === "engineer" && p.facilityIds.includes(f.id)).length));
  return [
    { label: "Facilities in this organisation", used: sitesOf(fs, orgId).length, limit: PER_ORG },
    { label: "Org Admins", used: live.filter(p => p.role === "org-admin").length, limit: PLAN.orgAdmins },
    { label: "CXOs", used: live.filter(p => p.role === "cxo").length, limit: PLAN.cxos },
    { label: "Managers", used: live.filter(p => p.role === "manager").length, limit: PLAN.managers },
    { label: "Engineers at the busiest facility", used: engineersMax, limit: PLAN.engineersPerFacility },
  ];
}

type Result = { ok: true; message: string } | { ok: false; error: string };
const deny = (user: User): Result | null => (can(user, "people.manage") ? null : { ok: false, error: "Only an Org Admin can change people and facilities." });

function limitError(role: RoleId, facilityIds: string[], ignoreId?: string): string | null {
  const live = people.filter(p => counts(p) && p.id !== ignoreId);
  if (role === "org-admin" && live.filter(p => p.role === "org-admin").length >= PLAN.orgAdmins) return `Your plan allows ${PLAN.orgAdmins} Org Admins. Request more in Plan.`;
  if (role === "cxo" && live.filter(p => p.role === "cxo").length >= PLAN.cxos) return `Your plan allows ${PLAN.cxos} CXOs. Request more in Plan.`;
  if (role === "manager" && live.filter(p => p.role === "manager").length >= PLAN.managers) return `Your plan allows ${PLAN.managers} Managers. Request more in Plan.`;
  if (role === "engineer") {
    const full = facilityIds.find(id => live.filter(p => p.role === "engineer" && p.facilityIds.includes(id)).length >= PLAN.engineersPerFacility);
    if (full) return `${sites.find(f => f.id === full)?.name} already has ${PLAN.engineersPerFacility} Engineers, the plan's limit per facility.`;
  }
  return null;
}

export function invitePerson(user: User, input: { orgId?: string; name: string; email: string; role: Person["role"]; facilityIds: string[]; reportsTo?: string }): Result {
  const d = deny(user); if (d) return d;
  if (!input.name.trim()) return { ok: false, error: "Enter their name." };
  if (!/^\S+@\S+\.\S+$/.test(input.email.trim())) return { ok: false, error: "Enter an email address, like name@company.com." };
  if (people.some(p => p.email.toLowerCase() === input.email.trim().toLowerCase() && p.status !== "deactivated")) return { ok: false, error: "Someone with that email is already here." };
  if (input.role === "engineer" && !input.reportsTo) return { ok: false, error: "Choose the Manager this Engineer reports to." };
  const limit = limitError(input.role, input.facilityIds); if (limit) return { ok: false, error: limit };
  const person: Person = { id: `p-${Date.now()}`, name: input.name.trim(), email: input.email.trim(), role: input.role, orgId: input.orgId ?? "o1",
    facilityIds: input.role === "manager" || input.role === "engineer" ? input.facilityIds : [], reportsTo: input.role === "engineer" ? input.reportsTo : undefined, status: "invited", since: today() };
  people = [...people, person]; refresh();
  return { ok: true, message: `Invitation sent to ${person.email}. They count toward your plan until they accept or it's cancelled.` };
}

export function assignPerson(user: User, id: string, facilityIds: string[], reportsTo?: string): Result {
  const d = deny(user); if (d) return d;
  const p = people.find(x => x.id === id); if (!p) return { ok: false, error: "That person no longer exists." };
  if (p.role === "engineer" && !reportsTo) return { ok: false, error: "Choose the Manager this Engineer reports to." };
  const added = facilityIds.filter(f => !p.facilityIds.includes(f));
  const limit = p.role === "engineer" ? limitError("engineer", added, p.id) : null; if (limit) return { ok: false, error: limit };
  people = people.map(x => (x.id === id ? { ...x, facilityIds, reportsTo: p.role === "engineer" ? reportsTo : x.reportsTo } : x)); refresh();
  return { ok: true, message: `${p.name}'s assignments updated.` };
}

export function setPersonStatus(user: User, id: string, status: "active" | "deactivated", reassignTo?: string): Result {
  const d = deny(user); if (d) return d;
  const p = people.find(x => x.id === id); if (!p) return { ok: false, error: "That person no longer exists." };
  if (status === "deactivated") {
    if (p.id === user.id) return { ok: false, error: "You can't deactivate yourself. Ask another Org Admin." };
    if (p.role === "org-admin" && people.filter(x => x.role === "org-admin" && x.status === "active").length <= 1) return { ok: false, error: "The organisation needs at least one active Org Admin." };
    const reports = people.filter(x => x.reportsTo === p.id && x.status !== "deactivated");
    if (reports.length && !reassignTo) return { ok: false, error: `${p.name} has ${reports.length} direct ${reports.length === 1 ? "report" : "reports"}. Choose who they report to now.` };
    people = people.map(x => (x.id === id ? { ...x, status: "deactivated" } : x.reportsTo === p.id && reassignTo ? { ...x, reportsTo: reassignTo } : x)); refresh();
    return { ok: true, message: `${p.name} deactivated. Their data and history stay; they can't sign in.${reports.length ? ` ${reports.length} ${reports.length === 1 ? "person now reports" : "people now report"} to ${people.find(x => x.id === reassignTo)?.name}.` : ""}` };
  }
  const limit = limitError(p.role, p.facilityIds, p.id); if (limit) return { ok: false, error: limit };
  people = people.map(x => (x.id === id ? { ...x, status: "active" } : x)); refresh();
  return { ok: true, message: `${p.name} reactivated.` };
}

export function resendInvite(user: User, id: string): Result {
  const d = deny(user); if (d) return d;
  const p = people.find(x => x.id === id); if (!p) return { ok: false, error: "That person no longer exists." };
  people = people.map(x => (x.id === id ? { ...x, status: "invited", since: today() } : x)); refresh();
  return { ok: true, message: `Invitation sent again to ${p.email}. It's valid for 14 days.` };
}

export function addFacility(user: User, input: { orgId: string; name: string; type: string; address: string; city: string; areaM2: number }): Result {
  if (!can(user, "facility.manage")) return { ok: false, error: "Only an Org Admin can add facilities." };
  if (!input.name.trim()) return { ok: false, error: "Enter the facility's name." };
  if (sitesOf(sites, input.orgId).length >= PER_ORG) return { ok: false, error: `An organisation can have up to ${PER_ORG} facilities. Archive one or ask SA-NEST; nothing is removed.` };
  const f: Facility = { id: `f-${Date.now()}`, orgId: input.orgId, name: input.name.trim(), type: input.type, address: input.address.trim(), city: input.city.trim(), country: "Qatar",
    areaM2: input.areaM2 || 0, detail: "", submitted: 0, total: 0, tonnes: 0, managers: [], engineers: [] };
  sites = [...sites.filter(s => s.id !== ORG_WIDE), f, ...sites.filter(s => s.id === ORG_WIDE)]; refresh();
  return { ok: true, message: `${f.name} added. Open it to add its equipment and meters, and assign a Manager and Engineers in Settings › People.` };
}

export function setFacilityArchived(user: User, id: string, archived: boolean): Result {
  if (!can(user, "facility.manage")) return { ok: false, error: "Only an Org Admin can archive facilities." };
  const f = sites.find(x => x.id === id); if (!f) return { ok: false, error: "That facility no longer exists." };
  if (!archived && sitesOf(sites, f.orgId).length >= PER_ORG) return { ok: false, error: `This organisation already has ${PER_ORG} facilities. Archive another to restore this one.` };
  sites = sites.map(x => (x.id === id ? { ...x, archived } : x)); refresh();
  return { ok: true, message: archived ? `${f.name} archived. It stops asking for data; its records and reports stay.` : `${f.name} restored.` };
}

/** Upgrade requests the Org Admin sends; the Platform Admin sees them in Requests. */
export interface UpgradeRequest { id: string; org: string; what: string; why: string; by: string; on: string; status: "open" | "approved" | "declined" }
let requests: UpgradeRequest[] = [
  { id: "req-ghg", org: "Gulf Healthcare Group", what: "Facilities: 2 → 5", why: "Opening three clinics in 2027", by: "Omar Haddad", on: "26 Nov 2026", status: "open" },
];
export const useRequests = (): UpgradeRequest[] => useSyncExternalStore(subscribe, () => requests, () => requests);
export function requestUpgrade(user: User, what: string, why: string): Result {
  if (!can(user, "facility.manage")) return { ok: false, error: "Only an Org Admin can request a plan change." };
  if (!why.trim()) return { ok: false, error: "Say what you need it for, so SA-NEST can choose the right plan." };
  requests = [{ id: `req-${Date.now()}`, org: "Qatar Hotel Group", what, why: why.trim(), by: user.name, on: today(), status: "open" }, ...requests]; notify();
  return { ok: true, message: "Request sent to SA-NEST. You'll be notified when it's answered; nothing changes until then." };
}
export function answerRequest(id: string, status: "approved" | "declined") {
  requests = requests.map(r => (r.id === id ? { ...r, status } : r)); notify();
}
