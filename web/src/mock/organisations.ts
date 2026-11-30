/* MOCK: organisations, plus the Platform Admin's view of customers (plans and usage only, never their data). */
import type { ActionItem, CustomerOrg, Organisation, PlanTier } from "@/types/domain";

export const organisations: Organisation[] = [
  { id: "o1", name: "Qatar Hotel Group", mark: "QH", sector: "Hospitality", country: "Qatar", createdOn: "12 Jan 2025" },
  { id: "o2", name: "Gulf Healthcare Group", mark: "GH", sector: "Healthcare", country: "Qatar", createdOn: "3 Feb 2025" },
];

/** How many organisations an Org Admin can run, and facilities per organisation. **Needs PO** (replaces the plan's facility limit) */
export const accountLimits = { organisations: 10, facilitiesPerOrganisation: 10 };
export const findOrganisation = (id: string) => organisations.find(o => o.id === id);

export const customerOrgs: CustomerOrg[] = [
  { name: "Qatar Hotel Group", status: "Active", plan: "Growth", facilities: "3 of 5", people: "9", ends: "1 Mar 2027", orgAdmin: "Omar Haddad" },
  { name: "Gulf Healthcare Group", status: "Active", plan: "Starter", facilities: "2 of 2", people: "4", ends: "15 Jun 2027", orgAdmin: "Omar Haddad" },
  { name: "Desert Bloom Retail", status: "Expired", plan: "Starter", facilities: "1 of 2", people: "1", ends: "20 Oct 2026", orgAdmin: "Mona Fares" },
  { name: "Al Noor Logistics", status: "Awaiting plan", plan: "Starter (pending)", facilities: "—", people: "1 invited", ends: "—", orgAdmin: "Rania Aziz (invited)" },
];

/** The Platform Admin's queue. */
export const platformQueue: ActionItem[] = [
  { title: "Gulf Healthcare Group asked for more facilities", detail: "At its limit (2 of 2) · requested 5 · 2 days ago", action: "Review", primary: true, tone: "warning", icon: "plan", target: "requests" },
  { title: "Al Noor Logistics is waiting for its plan", detail: "Organisation created yesterday by Rania Aziz", action: "Apply plan", tone: "info", icon: "alert", target: "organisations" },
  { title: "Rania Aziz's invitation expires in 6 days", detail: "First Org Admin · Al Noor Logistics", action: "Resend", tone: "info", icon: "mail", target: "requests" },
];

export const planTiers: PlanTier[] = [
  { name: "Starter", facilities: 2, orgAdmins: 1, cxos: 1, managers: 2, engineersPerFacility: 2, customers: 3 },
  { name: "Growth", facilities: 5, orgAdmins: 2, cxos: 2, managers: 5, engineersPerFacility: 4, customers: 0 },
  { name: "Enterprise", facilities: 25, orgAdmins: 5, cxos: 3, managers: 20, engineersPerFacility: 10, customers: 0 },
];
