/*
 * MOCK: the asset registers (vehicles, equipment, meters) per facility, and the categories marked not applicable.
 * Only the Org Admin adds assets, inside the Scope 1 and 2 flow (PRODUCT.md §4). The vehicle fleet belongs to
 * Organisation-wide ("org"), not to a facility: Engineers and Managers never see it.
 */
import type { Asset, NotApplicable } from "@/types/domain";

const OMAR = "Omar Haddad";

export const assets: Asset[] = [
  // Doha Hotel
  { id: "a-f1-gen", facilityId: "f1", type: "equipment", name: "Backup generator", code: "DG-001", kind: "generator", fuel: "diesel", uses: ["stationary-fuel"], addedBy: OMAR, addedOn: "12 Jan 2026" },
  { id: "a-f1-kitchen", facilityId: "f1", type: "equipment", name: "Kitchen cookers", code: "KT-01", kind: "cooker", fuel: "lpg", uses: ["gas"], addedBy: OMAR, addedOn: "12 Jan 2026" },
  { id: "a-f1-chiller", facilityId: "f1", type: "equipment", name: "Chiller", code: "CH-001", kind: "chiller", refrigerant: "R-410A", uses: ["refrigerant"], addedBy: OMAR, addedOn: "12 Jan 2026" },
  { id: "a-f1-mtr", facilityId: "f1", type: "meter", name: "Main electricity meter", code: "MTR-001", kind: "electricity", supplier: "Kahramaa", uses: ["electricity"], addedBy: OMAR, addedOn: "12 Jan 2026" },
  { id: "a-f1-cool", facilityId: "f1", type: "meter", name: "District cooling meter", code: "CM-01", kind: "cooling", supplier: "Qatar Cool", uses: ["cooling"], addedBy: OMAR, addedOn: "12 Jan 2026" },

  // Lusail Hotel
  { id: "a-f2-gen", facilityId: "f2", type: "equipment", name: "Backup generator", code: "DG-002", kind: "generator", fuel: "diesel", uses: ["stationary-fuel"], addedBy: OMAR, addedOn: "3 Feb 2026" },
  { id: "a-f2-kitchen", facilityId: "f2", type: "equipment", name: "Kitchen cookers", code: "KT-02", kind: "cooker", fuel: "lpg", uses: ["gas"], addedBy: OMAR, addedOn: "3 Feb 2026" },
  { id: "a-f2-mtr", facilityId: "f2", type: "meter", name: "Main electricity meter", code: "MTR-002", kind: "electricity", supplier: "Kahramaa", uses: ["electricity"], addedBy: OMAR, addedOn: "3 Feb 2026" },
  { id: "a-f2-cool", facilityId: "f2", type: "meter", name: "District cooling meter", code: "CM-02", kind: "cooling", supplier: "Qatar Cool", uses: ["cooling"], addedBy: OMAR, addedOn: "3 Feb 2026" },

  // Al Wakrah Hotel (no Engineer yet: the Org Admin enters its data)
  { id: "a-f3-gen", facilityId: "f3", type: "equipment", name: "Backup generator", code: "DG-003", kind: "generator", fuel: "diesel", uses: ["stationary-fuel"], addedBy: OMAR, addedOn: "20 Mar 2026" },
  { id: "a-f3-kitchen", facilityId: "f3", type: "equipment", name: "Kitchen cookers", code: "KT-03", kind: "cooker", fuel: "lpg", uses: ["gas"], addedBy: OMAR, addedOn: "20 Mar 2026" },
  { id: "a-f3-mtr", facilityId: "f3", type: "meter", name: "Main electricity meter", code: "MTR-003", kind: "electricity", supplier: "Kahramaa", uses: ["electricity"], addedBy: OMAR, addedOn: "20 Mar 2026" },
  { id: "a-f3-cool", facilityId: "f3", type: "meter", name: "District cooling meter", code: "CM-03", kind: "cooling", supplier: "Qatar Cool", uses: ["cooling"], addedBy: OMAR, addedOn: "20 Mar 2026" },

  // Organisation-wide: the fleet (fuel preferred, one truck reports distance)
  { id: "a-org-van", facilityId: "org", type: "vehicle", name: "Guest shuttle van", code: "QA-4471", kind: "van", fuel: "petrol", uses: ["vehicle"], defaultUnit: "L", addedBy: OMAR, addedOn: "12 Jan 2026" },
  { id: "a-org-truck1", facilityId: "org", type: "vehicle", name: "Delivery truck 01", code: "QA-5120", kind: "truck", fuel: "diesel", uses: ["vehicle"], defaultUnit: "km", addedBy: OMAR, addedOn: "12 Jan 2026" },
  { id: "a-org-truck2", facilityId: "org", type: "vehicle", name: "Delivery truck 02", code: "QA-5121", kind: "truck", fuel: "diesel", uses: ["vehicle"], defaultUnit: "L", addedBy: OMAR, addedOn: "5 Jun 2026" },
];

export const assetsAt = (facilityId: string) => assets.filter(a => a.facilityId === facilityId && !a.archived);
export const findAsset = (id: string) => assets.find(a => a.id === id);

/** Categories that don't apply at a facility, with the reason. */
export const notApplicable: NotApplicable[] = [
  { facilityId: "f1", activityTypeId: "vehicle", reason: "Fleet is reported Organisation-wide", by: OMAR, on: "12 Jan 2026" },
  { facilityId: "f2", activityTypeId: "vehicle", reason: "Fleet is reported Organisation-wide", by: OMAR, on: "3 Feb 2026" },
  { facilityId: "f2", activityTypeId: "refrigerant", reason: "No refrigerant equipment on site", by: OMAR, on: "3 Feb 2026" },
  { facilityId: "f3", activityTypeId: "vehicle", reason: "Fleet is reported Organisation-wide", by: OMAR, on: "20 Mar 2026" },
  { facilityId: "f3", activityTypeId: "refrigerant", reason: "Chillers are serviced by Qatar Cool under the cooling contract", by: OMAR, on: "20 Mar 2026" },
];
