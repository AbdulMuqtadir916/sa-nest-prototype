/* MOCK: demo accounts, one per role (plus a second Engineer with one facility). Every password is DEMO_PASSWORD. */
import type { User } from "@/types/domain";

export const DEMO_PASSWORD = "demo1234";

export const users: User[] = [
  { id: "u-pa1", name: "Sara Al-Mansoori", firstName: "Sara", email: "sara@sa-nest.demo", role: "platform-admin", initials: "SA", orgIds: [], facilityIds: [], summary: "SA-NEST staff. Plans, limits and customer status. Never sees organisation data." },
  { id: "u-oa1", name: "Omar Haddad", firstName: "Omar", email: "omar@qhg.demo", role: "org-admin", initials: "OH", orgIds: ["o1", "o2"], facilityIds: [], summary: "Runs two organisations. Sets up facilities and people, can enter data anywhere." },
  { id: "u-cxo1", name: "Layla Nasser", firstName: "Layla", email: "layla@qhg.demo", role: "cxo", initials: "LN", orgIds: ["o1"], facilityIds: [], summary: "Executive. The whole organisation, read-only, plus reports." },
  { id: "u-m1", name: "Ahmed Karim", firstName: "Ahmed", email: "ahmed@qhg.demo", role: "manager", initials: "AK", orgIds: ["o1"], facilityIds: ["f1", "f2"], summary: "Oversees Doha Hotel and Lusail Hotel. Follows his team's progress, read-only." },
  { id: "u-e1", name: "Yusuf Ali", firstName: "Yusuf", email: "yusuf@qhg.demo", role: "engineer", initials: "YA", orgIds: ["o1"], facilityIds: ["f1", "f2"], summary: "Submits monthly data for Doha Hotel and Lusail Hotel. Reports to Ahmed." },
  { id: "u-e2", name: "Priya Menon", firstName: "Priya", email: "priya@qhg.demo", role: "engineer", initials: "PM", orgIds: ["o1"], facilityIds: ["f2"], summary: "Submits data for one facility, Lusail Hotel, so she gets no facility picker." },
];

export const findUser = (id: string | null) => users.find(u => u.id === id) ?? null;
export const findUserByEmail = (email: string) => users.find(u => u.email.toLowerCase() === email.trim().toLowerCase()) ?? null;
