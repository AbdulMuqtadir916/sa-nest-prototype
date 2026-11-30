/*
 * MOCK: the asset registers (vehicles, equipment, meters, and for Scope 3 suppliers and contracts) per facility, and
 * the categories marked not applicable.
 * Only the Org Admin adds assets, inside the Scope 1 and 2 flow (PRODUCT.md §4). The vehicle fleet belongs to
 * Organisation-wide ("org"), not to a facility: Engineers and Managers never see it.
 */
import type { Asset, NotApplicable } from "@/types/domain";

const OMAR = "Omar Haddad";

export const assets: Asset[] = [
  // Doha Hotel
  { id: "a-f1-gen", facilityId: "f1", type: "equipment", name: "Backup generator", code: "DG-001", kind: "generator", fuel: "diesel", uses: ["stationary-fuel"], addedBy: OMAR, addedOn: "12 Jan 2025" },
  { id: "a-f1-kitchen", facilityId: "f1", type: "equipment", name: "Kitchen cookers", code: "KT-01", kind: "cooker", fuel: "lpg", uses: ["gas"], addedBy: OMAR, addedOn: "12 Jan 2025" },
  { id: "a-f1-chiller", facilityId: "f1", type: "equipment", name: "Chiller", code: "CH-001", kind: "chiller", refrigerant: "R-410A", uses: ["refrigerant"], addedBy: OMAR, addedOn: "12 Jan 2025" },
  { id: "a-f1-mtr", facilityId: "f1", type: "meter", name: "Main electricity meter", code: "MTR-001", kind: "electricity", supplier: "Kahramaa", uses: ["electricity"], addedBy: OMAR, addedOn: "12 Jan 2025" },
  { id: "a-f1-cool", facilityId: "f1", type: "meter", name: "District cooling meter", code: "CM-01", kind: "cooling", supplier: "Qatar Cool", uses: ["cooling"], addedBy: OMAR, addedOn: "12 Jan 2025" },

  // Lusail Hotel
  { id: "a-f2-gen", facilityId: "f2", type: "equipment", name: "Backup generator", code: "DG-002", kind: "generator", fuel: "diesel", uses: ["stationary-fuel"], addedBy: OMAR, addedOn: "3 Feb 2025" },
  { id: "a-f2-kitchen", facilityId: "f2", type: "equipment", name: "Kitchen cookers", code: "KT-02", kind: "cooker", fuel: "lpg", uses: ["gas"], addedBy: OMAR, addedOn: "3 Feb 2025" },
  { id: "a-f2-mtr", facilityId: "f2", type: "meter", name: "Main electricity meter", code: "MTR-002", kind: "electricity", supplier: "Kahramaa", uses: ["electricity"], addedBy: OMAR, addedOn: "3 Feb 2025" },
  { id: "a-f2-cool", facilityId: "f2", type: "meter", name: "District cooling meter", code: "CM-02", kind: "cooling", supplier: "Qatar Cool", uses: ["cooling"], addedBy: OMAR, addedOn: "3 Feb 2025" },

  // Al Wakrah Hotel (no Engineer yet)
  { id: "a-f3-gen", facilityId: "f3", type: "equipment", name: "Backup generator", code: "DG-003", kind: "generator", fuel: "diesel", uses: ["stationary-fuel"], addedBy: OMAR, addedOn: "20 Mar 2026" },
  { id: "a-f3-kitchen", facilityId: "f3", type: "equipment", name: "Kitchen cookers", code: "KT-03", kind: "cooker", fuel: "lpg", uses: ["gas"], addedBy: OMAR, addedOn: "20 Mar 2026" },
  { id: "a-f3-mtr", facilityId: "f3", type: "meter", name: "Main electricity meter", code: "MTR-003", kind: "electricity", supplier: "Kahramaa", uses: ["electricity"], addedBy: OMAR, addedOn: "20 Mar 2026" },
  { id: "a-f3-cool", facilityId: "f3", type: "meter", name: "District cooling meter", code: "CM-03", kind: "cooling", supplier: "Qatar Cool", uses: ["cooling"], addedBy: OMAR, addedOn: "20 Mar 2026" },

  // Gulf Healthcare Group · Al Sadd Clinic
  { id: "a-f4-gen", facilityId: "f4", type: "equipment", name: "Standby generator", code: "GHG-DG-01", kind: "generator", fuel: "diesel", uses: ["stationary-fuel"], addedBy: OMAR, addedOn: "3 Feb 2025" },
  { id: "a-f4-mtr", facilityId: "f4", type: "meter", name: "Main electricity meter", code: "GHG-MTR-01", kind: "electricity", supplier: "Kahramaa", uses: ["electricity"], addedBy: OMAR, addedOn: "3 Feb 2025" },

  // Gulf Healthcare Group · West Bay Medical Centre
  { id: "a-f5-gen", facilityId: "f5", type: "equipment", name: "Emergency generator", code: "GHG-DG-02", kind: "generator", fuel: "diesel", uses: ["stationary-fuel"], addedBy: OMAR, addedOn: "3 Feb 2025" },
  { id: "a-f5-chiller", facilityId: "f5", type: "equipment", name: "Theatre chiller", code: "GHG-CH-01", kind: "chiller", refrigerant: "R-134a", uses: ["refrigerant"], addedBy: OMAR, addedOn: "3 Feb 2025" },
  { id: "a-f5-mtr", facilityId: "f5", type: "meter", name: "Main electricity meter", code: "GHG-MTR-02", kind: "electricity", supplier: "Kahramaa", uses: ["electricity"], addedBy: OMAR, addedOn: "3 Feb 2025" },
  { id: "a-f5-cool", facilityId: "f5", type: "meter", name: "District cooling meter", code: "GHG-CM-02", kind: "cooling", supplier: "Qatar Cool", uses: ["cooling"], addedBy: OMAR, addedOn: "3 Feb 2025" },

  // ── Scope 3: water meters, suppliers and contracts ──
  { id: "a-f1-water", facilityId: "f1", type: "meter", name: "Main water meter", code: "WTR-001", kind: "water", supplier: "Kahramaa", uses: ["water"], addedBy: OMAR, addedOn: "12 Jan 2025" },
  { id: "a-f1-fnb", facilityId: "f1", type: "supplier", name: "Food and beverage suppliers", code: "PO-FNB-01", kind: "spend-food", uses: ["purchases"], addedBy: OMAR, addedOn: "12 Jan 2025" },
  { id: "a-f1-waste", facilityId: "f1", type: "supplier", name: "General waste: Ecoserv", code: "WC-1101", kind: "waste-landfill", uses: ["waste"], addedBy: OMAR, addedOn: "12 Jan 2025" },
  { id: "a-f1-recycle", facilityId: "f1", type: "supplier", name: "Recycling: Averda", code: "WC-1102", kind: "waste-recycling", uses: ["waste"], addedBy: OMAR, addedOn: "12 Jan 2025" },
  { id: "a-f2-water", facilityId: "f2", type: "meter", name: "Main water meter", code: "WTR-002", kind: "water", supplier: "Kahramaa", uses: ["water"], addedBy: OMAR, addedOn: "3 Feb 2025" },
  { id: "a-f2-fnb", facilityId: "f2", type: "supplier", name: "Food and beverage suppliers", code: "PO-FNB-02", kind: "spend-food", uses: ["purchases"], addedBy: OMAR, addedOn: "3 Feb 2025" },
  { id: "a-f2-waste", facilityId: "f2", type: "supplier", name: "General waste: Ecoserv", code: "WC-1201", kind: "waste-landfill", uses: ["waste"], addedBy: OMAR, addedOn: "3 Feb 2025" },
  { id: "a-f3-water", facilityId: "f3", type: "meter", name: "Main water meter", code: "WTR-003", kind: "water", supplier: "Kahramaa", uses: ["water"], addedBy: OMAR, addedOn: "20 Mar 2026" },
  { id: "a-f3-waste", facilityId: "f3", type: "supplier", name: "General waste: Ecoserv", code: "WC-1301", kind: "waste-landfill", uses: ["waste"], addedBy: OMAR, addedOn: "20 Mar 2026" },
  { id: "a-f4-water", facilityId: "f4", type: "meter", name: "Main water meter", code: "GHG-WTR-01", kind: "water", supplier: "Kahramaa", uses: ["water"], addedBy: OMAR, addedOn: "3 Feb 2025" },
  { id: "a-f4-clinical", facilityId: "f4", type: "supplier", name: "Clinical waste: Seashore", code: "GHG-WC-01", kind: "waste-incineration", uses: ["waste"], addedBy: OMAR, addedOn: "3 Feb 2025" },
  { id: "a-f5-water", facilityId: "f5", type: "meter", name: "Main water meter", code: "GHG-WTR-02", kind: "water", supplier: "Kahramaa", uses: ["water"], addedBy: OMAR, addedOn: "3 Feb 2025" },
  { id: "a-f5-supplies", facilityId: "f5", type: "supplier", name: "Medical supplies", code: "GHG-PO-02", kind: "spend-goods", uses: ["purchases"], addedBy: OMAR, addedOn: "3 Feb 2025" },
  { id: "a-f5-clinical", facilityId: "f5", type: "supplier", name: "Clinical waste: Seashore", code: "GHG-WC-02", kind: "waste-incineration", uses: ["waste"], addedBy: OMAR, addedOn: "3 Feb 2025" },
  { id: "a-f5-waste", facilityId: "f5", type: "supplier", name: "General waste: Ecoserv", code: "GHG-WC-03", kind: "waste-landfill", uses: ["waste"], addedBy: OMAR, addedOn: "3 Feb 2025" },
  { id: "a-org-travel", facilityId: "org", type: "supplier", name: "Corporate travel agency", code: "TA-QHG", kind: "travel-agency", uses: ["travel"], defaultUnit: "pkm", addedBy: OMAR, addedOn: "12 Jan 2025" },

  // Organisation-wide: the fleet (fuel preferred, one truck reports distance)
  { id: "a-org-van", facilityId: "org", type: "vehicle", name: "Guest shuttle van", code: "QA-4471", kind: "van", fuel: "petrol", uses: ["vehicle"], defaultUnit: "L", addedBy: OMAR, addedOn: "12 Jan 2025" },
  { id: "a-org-truck1", facilityId: "org", type: "vehicle", name: "Delivery truck 01", code: "QA-5120", kind: "truck", fuel: "diesel", uses: ["vehicle"], defaultUnit: "km", addedBy: OMAR, addedOn: "12 Jan 2025" },
  { id: "a-org-truck2", facilityId: "org", type: "vehicle", name: "Delivery truck 02", code: "QA-5121", kind: "truck", fuel: "diesel", uses: ["vehicle"], defaultUnit: "L", addedBy: OMAR, addedOn: "5 Jun 2026" },
];

export const assetsAt = (facilityId: string) => assets.filter(a => a.facilityId === facilityId && !a.archived);
export const findAsset = (id: string) => assets.find(a => a.id === id);

/** Categories that don't apply at a facility, with the reason. */
export const notApplicable: NotApplicable[] = [
  { facilityId: "f1", activityTypeId: "vehicle", reason: "Fleet is reported Organisation-wide", by: OMAR, on: "12 Jan 2025" },
  { facilityId: "f2", activityTypeId: "vehicle", reason: "Fleet is reported Organisation-wide", by: OMAR, on: "3 Feb 2025" },
  { facilityId: "f2", activityTypeId: "refrigerant", reason: "No refrigerant equipment on site", by: OMAR, on: "3 Feb 2025" },
  { facilityId: "f3", activityTypeId: "vehicle", reason: "Fleet is reported Organisation-wide", by: OMAR, on: "20 Mar 2026" },
  { facilityId: "f4", activityTypeId: "vehicle", reason: "Patient transport is contracted out", by: OMAR, on: "3 Feb 2025" },
  { facilityId: "f4", activityTypeId: "refrigerant", reason: "Split units serviced by the landlord", by: OMAR, on: "3 Feb 2025" },
  { facilityId: "f4", activityTypeId: "cooling", reason: "Cooled by split units on the electricity meter", by: OMAR, on: "3 Feb 2025" },
  { facilityId: "f4", activityTypeId: "gas", reason: "No gas on site", by: OMAR, on: "3 Feb 2025" },
  { facilityId: "f5", activityTypeId: "vehicle", reason: "Patient transport is contracted out", by: OMAR, on: "3 Feb 2025" },
  { facilityId: "f5", activityTypeId: "gas", reason: "Kitchen is all-electric", by: OMAR, on: "3 Feb 2025" },
  { facilityId: "f1", activityTypeId: "travel", reason: "Booked centrally: reported Organisation-wide", by: OMAR, on: "12 Jan 2025" },
  { facilityId: "f2", activityTypeId: "travel", reason: "Booked centrally: reported Organisation-wide", by: OMAR, on: "3 Feb 2025" },
  { facilityId: "f3", activityTypeId: "travel", reason: "Booked centrally: reported Organisation-wide", by: OMAR, on: "20 Mar 2026" },
  { facilityId: "f3", activityTypeId: "purchases", reason: "Food and supplies are bought centrally by Lusail Hotel", by: OMAR, on: "20 Mar 2026" },
  { facilityId: "f4", activityTypeId: "purchases", reason: "Supplies are bought centrally by West Bay Medical Centre", by: OMAR, on: "3 Feb 2025" },
  { facilityId: "f3", activityTypeId: "refrigerant", reason: "Chillers are serviced by Qatar Cool under the cooling contract", by: OMAR, on: "20 Mar 2026" },
];
