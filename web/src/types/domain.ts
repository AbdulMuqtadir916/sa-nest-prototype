/*
 * Domain types shared by the mock data (src/mock/) and the screens.
 * When a real API arrives, keep these shapes (or adapt them in one place) and replace src/mock/ with API calls.
 * Vocabulary follows the glossary in PRODUCT.md §7.
 */

export type RoleId = "platform-admin" | "org-admin" | "cxo" | "manager" | "engineer";

export interface User {
  id: string;
  name: string;
  firstName: string;
  email: string;
  role: RoleId;
  initials: string;
  /** Organisations this person belongs to. Org Admins can have several; the Platform Admin has none. */
  orgIds: string[];
  /** Assigned facilities: Managers oversee them, Engineers submit data for them. */
  facilityIds: string[];
  /** One line describing the account, shown on the demo sign-in screen. */
  summary: string;
}

/** A client organisation the Org Admin runs (max 10 per account; each up to 10 facilities). **Needs PO** */
export interface Organisation {
  id: string;
  name: string;
  /** Two letters for the logo square. */
  mark: string;
  /** Industry, shown on its card (Hospitality, Healthcare…). */
  sector?: string;
  country?: string;
  createdOn?: string;
}

/** GHG Protocol scopes. Scope 3 (value chain) is in the prototype for four categories. **Needs PO** */
export type Scope = 1 | 2 | 3;

export interface Facility {
  id: string;
  /** The organisation it belongs to. */
  orgId: string;
  name: string;
  detail: string;
  /** What kind of site it is (Hotel, Hospital, Office…). */
  type: string;
  /** Where it is: street or district, city, country. */
  address: string;
  city: string;
  country: string;
  /** Floor area in m², used for intensity (kgCO₂e per m²). */
  areaM2: number;
  /** Sources submitted / expected for the current period. */
  submitted: number;
  total: number;
  /** tCO₂e for the current period so far. */
  tonnes: number;
  managers: string[];
  engineers: string[];
  /** Archived facilities stop asking for data; their records stay (Org Admin, Settings › Facilities). */
  archived?: boolean;
}

export type PersonStatus = "active" | "invited" | "expired" | "deactivated";

/** Someone in an organisation (Settings › People). Demo sign-in accounts are a subset (users.ts). */
export interface Person {
  id: string;
  name: string;
  email: string;
  role: Exclude<RoleId, "platform-admin">;
  orgId: string;
  /** Managers oversee these facilities; Engineers submit for them. */
  facilityIds: string[];
  /** Engineers report to exactly one Manager (PRODUCT.md §5). */
  reportsTo?: string;
  status: PersonStatus;
  /** Joined, or invited, on. */
  since: string;
}

/** One month of emissions by scope (tCO₂e). `incomplete` = data collection still open: never shown as a drop. */
export interface MonthlyEmissions { month: string; scope1: number; scope2: number; scope3?: number; incomplete?: boolean }

export interface OrgKpis {
  monthTotal: number;
  sourcesSubmitted: number;
  sourcesTotal: number;
  yearToDate: number;
  yearChange: string;
  scope1Share: number;
  scope2Share: number;
}

export type ActionTone = "warning" | "info" | "success";
export type ActionIcon = "alert" | "user" | "mail" | "plan";
/** Where an action takes people: a main tab. */
export type ActionTarget = "facilities" | "emissions" | "reports" | "settings" | "organisations" | "requests";
export interface ActionItem { title: string; detail: string; action: string; primary?: boolean; tone: ActionTone; icon: ActionIcon; target?: ActionTarget }

/** A saved, dated copy of an inventory (PRODUCT.md §7 "Report snapshot"). Figures are frozen when it is saved. */
export interface ReportSnapshot {
  id: string;
  name: string;
  /** Organisation or one facility. */
  scope: "organisation" | "facility";
  /** The organisation it covers, or "all" for a consolidated report across organisations. */
  orgId?: string;
  facilityId?: string;
  /** "Organisation" or the facility name. */
  scopeLabel: string;
  /** "YYYY-MM" for a month, "YYYY" for a year to date. */
  periodId: string;
  periodLabel: string;
  saved: string;
  savedBy: string;
  /** "Closed period" or "Open period (draft)": a draft can still change. */
  status: string;
  tonnes: number;
  scope1: number;
  scope2: number;
  /** Value chain. Reports saved before Scope 3 was added have none. */
  scope3?: number;
  /** Generated in a standard's structure (GHG Protocol, GRI…); none for a plain monthly inventory. */
  framework?: string;
  coverage: number;
  estimated: number;
}

/** A month being closed or reopened (the ledger keeps every change). */
export interface PeriodEvent { periodId: string; action: "closed" | "reopened"; by: string; on: string; reason?: string }

export interface MissingSource { source: string; facility: string; owner: string; since: string }

export interface TeamMember { name: string; role: string; relation: string; facilities: string; progress: string; last: string; status: "Active" | "Invited" | "Deactivated" }

export type OrgStatus = "Active" | "Awaiting plan" | "Suspended" | "Expired";
export interface CustomerOrg { name: string; status: OrgStatus; plan: string; facilities: string; people: string; ends: string; orgAdmin: string }

export interface PlanTier { name: string; facilities: number; orgAdmins: number; cxos: number; managers: number; engineersPerFacility: number; customers: number }

/** The banner text for a role's Home. */
export interface HomeBanner { summary: string }

/* ───────────────────────── Scope 1 and 2: assets, activities, records, factors ─────────────────────────
 * PRODUCT.md §7. An Asset (vehicle, equipment, meter) sits at a facility or Organisation-wide. What it `uses`
 * decides which ActivityTypes it needs each month; asset + activity type = an emission source.
 * An ActivityRecord holds every version of the value for one source in one period.
 */

/** The three registers. */
/** Registers: vehicles, equipment and meters (Scope 1 and 2, water), and suppliers and contracts (Scope 3). */
export type AssetType = "vehicle" | "equipment" | "meter" | "supplier";
export type VehicleKind = "car" | "van" | "truck" | "bus" | "motorbike" | "forklift";
export type EquipmentKind = "generator" | "boiler" | "chiller" | "ac-unit" | "cooker" | "fridge";
export type MeterKind = "electricity" | "cooling" | "heat" | "water";
/** Scope 3 suppliers and contracts: what they are decides the factor (waste treatment, spend category, travel). */
export type SupplierKind = "waste-landfill" | "waste-recycling" | "waste-compost" | "waste-incineration" | "spend-food" | "spend-goods" | "spend-services" | "travel-agency";
export type AssetKind = VehicleKind | EquipmentKind | MeterKind | SupplierKind;
export type FuelType = "diesel" | "petrol" | "lpg" | "natural-gas" | "cng";
export type RefrigerantType = "R-410A" | "R-134a" | "R-32" | "R-404A" | "R-22";

/** What is being reported. Sets scope, category, units and factor (see src/mock/activity-types.ts). */
export type ActivityTypeId = "stationary-fuel" | "vehicle" | "gas" | "refrigerant" | "electricity" | "cooling" | "heat"
  // Scope 3
  | "water" | "purchases" | "waste" | "travel";

/** How a quantity is measured: fuel (L, kg), distance (km) or energy bought (kWh, TRh). */
export type ActivityBasis = "fuel" | "distance" | "refrigerant" | "energy" | "volume" | "spend" | "mass";

export interface ActivityUnit {
  unit: string;
  /** Shown on the unit switch, e.g. "Litres of fuel". */
  label: string;
  basis: ActivityBasis;
  /** Shown first and recommended (fuel over distance for vehicles). */
  preferred?: boolean;
}

export interface ActivityType {
  id: ActivityTypeId;
  scope: Scope;
  /** GHG Protocol category, e.g. "Mobile combustion". */
  category: string;
  /** Short name on picture cards, e.g. "Vehicle fuel or distance". */
  label: string;
  /** What it is in plain words. */
  plain: string;
  /** What to attach as evidence. */
  evidence: string;
  /** Picture (3D render; credits in public/images/sources/CREDITS.md). Scope 3 has none yet: an icon is shown instead (activity-picture.tsx). */
  image?: string;
  /** Scope 3 only: the GHG Protocol category number, e.g. 5 for waste. */
  scope3Category?: number;
  /** Which register its assets come from. */
  assetType: AssetType;
  /** Units people can enter; the first preferred one is the default. Fixed per record once saved. */
  units: ActivityUnit[];
  /** Can be estimated when the bill isn't in yet (electricity only, PRODUCT.md §5). */
  estimable?: boolean;
}

export interface Asset {
  id: string;
  /** A facility id, or "org" for Organisation-wide (the fleet). */
  facilityId: string;
  type: AssetType;
  /** What people call it: "Guest shuttle van", "Generator", "Main meter". */
  name: string;
  /** Plate, equipment ID or meter number: "QA-4471", "DG-001", "MTR-001". */
  code?: string;
  kind: AssetKind;
  fuel?: FuelType;
  refrigerant?: RefrigerantType;
  /** Meters only: who bills it (Kahramaa, Qatar Cool…). */
  supplier?: string;
  /** What it uses; each one is an activity type that needs data every month. */
  uses: ActivityTypeId[];
  /** Vehicles: the unit this one usually reports in ("L" or "km"). */
  defaultUnit?: string;
  addedBy: string;
  addedOn: string;
  /** Archived assets keep their records but stop asking for data. */
  archived?: boolean;
}

/** A category that doesn't apply at a facility, with the reason (every category is covered or N/A, PRODUCT.md §5). */
export interface NotApplicable {
  facilityId: string;
  activityTypeId: ActivityTypeId;
  reason: string;
  by: string;
  on: string;
}

/** One saved value. A record's versions are oldest first; the last one is current. */
export interface RecordVersion {
  value: number;
  unit: string;
  basis: "actual" | "estimated";
  /** "Nothing used this month": a real 0, not missing. */
  nothingUsed?: boolean;
  evidence?: string;
  note?: string;
  /** Required for every version after the first. */
  reason?: string;
  by: string;
  /** Display date, "26 Nov 2026". */
  on: string;
  /** When it was saved (ISO 8601 with offset), for the version timeline. */
  at?: string;
}

export interface ActivityRecord {
  id: string;
  facilityId: string;
  assetId: string;
  activityTypeId: ActivityTypeId;
  /** Reporting month, "YYYY-MM". */
  period: string;
  versions: RecordVersion[];
}

/** kgCO₂e per unit. Matched on activity type and unit, then the most specific of fuel, refrigerant or vehicle kind. */
export interface EmissionFactor {
  id: string;
  activityTypeId: ActivityTypeId;
  unit: string;
  fuel?: FuelType;
  refrigerant?: RefrigerantType;
  vehicleKind?: VehicleKind;
  /** Scope 3: the supplier or contract kind (waste treatment, spend category). */
  supplierKind?: SupplierKind;
  value: number;
  /** Factor set and version, shown under the live calculation. */
  set: string;
}

/** Average electricity use per facility type, for estimates (PRODUCT.md §5). */
export interface EnergyIntensity { facilityType: string; kWhPerM2Month: number; set: string }

/** A reporting month: "YYYY-MM" and its label. */
export interface Period { id: string; label: string; closed: boolean }

