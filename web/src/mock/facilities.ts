/*
 * MOCK: facilities of Omar's two organisations (Qatar Hotel Group o1, Gulf Healthcare Group o2) and the Manager's team.
 * What each facility reports lives in assets.ts (registers) and records.ts (values, every version).
 */
import type { Facility, MissingSource, TeamMember } from "@/types/domain";

export const facilities: Facility[] = [
  { id: "f1", orgId: "o1", name: "Doha Hotel", type: "Hotel", address: "Diplomatic Area, West Bay", city: "Doha", country: "Qatar", areaM2: 25000, detail: "West Bay · Ahmed Karim · Yusuf Ali", submitted: 8, total: 10, tonnes: 412.6, managers: ["Ahmed Karim"], engineers: ["Yusuf Ali"] },
  { id: "f2", orgId: "o1", name: "Lusail Hotel", type: "Hotel", address: "Marina District", city: "Lusail", country: "Qatar", areaM2: 18000, detail: "Marina District · Ahmed Karim, Fatima Rahman · Priya Menon", submitted: 6, total: 6, tonnes: 376.6, managers: ["Ahmed Karim", "Fatima Rahman"], engineers: ["Yusuf Ali", "Priya Menon"] },
  { id: "f3", orgId: "o1", name: "Al Wakrah Hotel", type: "Hotel", address: "Corniche Road", city: "Al Wakrah", country: "Qatar", areaM2: 14000, detail: "Corniche Road · no Engineer assigned", submitted: 1, total: 6, tonnes: 141.2, managers: ["Hana Saleh (invited)"], engineers: [] },
  // Gulf Healthcare Group (o2): no Engineers yet.
  { id: "f4", orgId: "o2", name: "Al Sadd Clinic", type: "Clinic", address: "Jawaan Street, Al Sadd", city: "Doha", country: "Qatar", areaM2: 6000, detail: "Al Sadd · no one assigned", submitted: 0, total: 0, tonnes: 0, managers: [], engineers: [] },
  { id: "f5", orgId: "o2", name: "West Bay Medical Centre", type: "Hospital", address: "Al Corniche Street, West Bay", city: "Doha", country: "Qatar", areaM2: 22000, detail: "West Bay · no one assigned", submitted: 0, total: 0, tonnes: 0, managers: [], engineers: [] },
  { id: "org", orgId: "o1", name: "Organisation-wide", type: "Central sources", address: "Head office, Lusail Boulevard", city: "Lusail", country: "Qatar", areaM2: 0, detail: "Central fleet, head office", submitted: 2, total: 2, tonnes: 356.0, managers: [], engineers: [] },
];
export const findFacility = (id: string) => facilities.find(f => f.id === id);

/** Missing sources at the Manager's facilities (Ahmed: Doha Hotel, Lusail Hotel). */
export const missingAtMyFacilities: MissingSource[] = [
  { source: "District cooling", facility: "Doha Hotel", owner: "Yusuf Ali", since: "Missing for 2 months" },
  { source: "Chiller (R-410A)", facility: "Doha Hotel", owner: "Yusuf Ali", since: "Due 10 Dec" },
];

/** The Manager's own people list: direct reports plus people at their facilities (PRODUCT.md §4). */
export const myTeam: TeamMember[] = [
  { name: "Yusuf Ali", role: "Engineer", relation: "Reports to you", facilities: "Doha Hotel, Lusail Hotel", progress: "7 of 9 submitted", last: "3 days ago", status: "Active" },
  { name: "Priya Menon", role: "Engineer", relation: "Reports to Fatima Rahman", facilities: "Lusail Hotel", progress: "4 of 4 submitted", last: "2 days ago", status: "Active" },
  { name: "Fatima Rahman", role: "Manager", relation: "Shares Lusail Hotel", facilities: "Lusail Hotel", progress: "—", last: "Yesterday", status: "Active" },
  { name: "Daniel Costa", role: "Engineer", relation: "Reports to you", facilities: "Doha Hotel", progress: "—", last: "Invitation pending", status: "Invited" },
];
