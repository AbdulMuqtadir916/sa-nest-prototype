/*
 * MOCK: what can be reported for Scope 1 and Scope 2 in V1 (PRODUCT.md §7 "Activity type").
 * Each activity type draws its assets from one register (vehicles, equipment or meters) and fixes the units people
 * can enter. A backend would serve these with the factor library.
 * Pictures: NVIDIA SimReady Assets, CC BY 4.0 (public/images/sources/CREDITS.md).
 */
import type { ActivityType, ActivityTypeId } from "@/types/domain";

export const activityTypes: Record<ActivityTypeId, ActivityType> = {
  "stationary-fuel": {
    id: "stationary-fuel", scope: 1, category: "Stationary combustion", label: "Fuel in equipment",
    plain: "Diesel or petrol burned on site, such as in a backup generator or boiler",
    evidence: "Fuel delivery note or generator log", image: "/images/sources/diesel.png", assetType: "equipment",
    units: [{ unit: "L", label: "Litres of fuel", basis: "fuel", preferred: true }],
  },
  vehicle: {
    id: "vehicle", scope: 1, category: "Mobile combustion", label: "Vehicle fuel or distance",
    plain: "Petrol or diesel used by your own vehicles. Electric vehicles show up in the electricity bill instead",
    evidence: "Fuel card statement, fuel receipts or odometer log", image: "/images/sources/vehicle-fuel.png", assetType: "vehicle",
    units: [
      { unit: "L", label: "Litres of fuel", basis: "fuel", preferred: true },
      { unit: "km", label: "Kilometres driven", basis: "distance" },
    ],
  },
  gas: {
    id: "gas", scope: 1, category: "Stationary combustion", label: "LPG or natural gas",
    plain: "LPG or natural gas used for cooking or heating",
    evidence: "Gas supplier invoice or cylinder delivery note", image: "/images/sources/gas.png", assetType: "equipment",
    units: [{ unit: "kg", label: "Kilograms of LPG", basis: "fuel", preferred: true }, { unit: "m³", label: "Cubic metres of natural gas", basis: "fuel" }],
  },
  refrigerant: {
    id: "refrigerant", scope: 1, category: "Fugitive emissions", label: "Refrigerant top-up",
    plain: "Refrigerant added to AC units, chillers or fridges",
    evidence: "Service report showing kg added", image: "/images/sources/refrigerant.png", assetType: "equipment",
    units: [{ unit: "kg", label: "Kilograms added", basis: "refrigerant", preferred: true }],
  },
  electricity: {
    id: "electricity", scope: 2, category: "Purchased electricity", label: "Grid electricity",
    plain: "Electricity bought from the grid",
    evidence: "Kahramaa bill or meter photo", image: "/images/sources/electricity.png", assetType: "meter",
    units: [{ unit: "kWh", label: "Kilowatt hours", basis: "energy", preferred: true }],
    estimable: true,
  },
  cooling: {
    id: "cooling", scope: 2, category: "Purchased cooling", label: "District cooling",
    plain: "Chilled water bought from a district cooling provider",
    evidence: "District cooling invoice", image: "/images/sources/cooling.png", assetType: "meter",
    units: [{ unit: "TRh", label: "Ton-refrigeration hours", basis: "energy", preferred: true }],
  },
  heat: {
    id: "heat", scope: 2, category: "Purchased heat and steam", label: "Heat and steam",
    plain: "Heat or steam bought from a supplier",
    evidence: "Supplier invoice", image: "/images/sources/heat.png", assetType: "meter",
    units: [{ unit: "kWh", label: "Kilowatt hours", basis: "energy", preferred: true }],
  },
};

/** Display order: Scope 1 first, then Scope 2. */
export const activityOrder: ActivityTypeId[] = ["stationary-fuel", "vehicle", "gas", "refrigerant", "electricity", "cooling", "heat"];

export const IMAGE_CREDIT = "3D renders: NVIDIA SimReady Assets, CC BY 4.0";
