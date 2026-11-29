/*
 * MOCK: everyone in Qatar Hotel Group (Settings › People). The demo sign-in accounts (users.ts) are the same people.
 * Facility pages work out their Managers and Engineers from this list, so assigning someone here shows up everywhere.
 * Plan: Qatar Hotel Group is on Growth (organisations.ts planTiers): limits are checked when inviting or adding.
 */
import type { Person } from "@/types/domain";

export const people: Person[] = [
  { id: "u-oa1", name: "Omar Haddad", email: "omar@qhg.demo", role: "org-admin", orgId: "o1", facilityIds: [], status: "active", since: "12 Jan 2025" },
  { id: "u-cxo1", name: "Layla Nasser", email: "layla@qhg.demo", role: "cxo", orgId: "o1", facilityIds: [], status: "active", since: "14 Jan 2025" },
  { id: "u-m1", name: "Ahmed Karim", email: "ahmed@qhg.demo", role: "manager", orgId: "o1", facilityIds: ["f1", "f2"], status: "active", since: "14 Jan 2025" },
  { id: "p-fr", name: "Fatima Rahman", email: "fatima@qhg.demo", role: "manager", orgId: "o1", facilityIds: ["f2"], status: "active", since: "3 Feb 2025" },
  { id: "p-hs", name: "Hana Saleh", email: "hana@qhg.demo", role: "manager", orgId: "o1", facilityIds: ["f3"], status: "expired", since: "20 Mar 2026" },
  { id: "u-e1", name: "Yusuf Ali", email: "yusuf@qhg.demo", role: "engineer", orgId: "o1", facilityIds: ["f1", "f2"], reportsTo: "u-m1", status: "active", since: "15 Jan 2025" },
  { id: "u-e2", name: "Priya Menon", email: "priya@qhg.demo", role: "engineer", orgId: "o1", facilityIds: ["f2"], reportsTo: "p-fr", status: "active", since: "4 Feb 2025" },
  { id: "p-dc", name: "Daniel Costa", email: "daniel@qhg.demo", role: "engineer", orgId: "o1", facilityIds: ["f1"], reportsTo: "u-m1", status: "invited", since: "24 Nov 2026" },
  { id: "p-ms", name: "Maria Santos", email: "maria@qhg.demo", role: "engineer", orgId: "o1", facilityIds: [], reportsTo: "p-fr", status: "active", since: "10 Nov 2026" },
];
