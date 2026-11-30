/*
 * MOCK: what can be reported for Scope 1, 2 and 3 (PRODUCT.md §7 "Activity type"). Scope 3 covers four categories
 * that suit hotels and clinics and can be reported monthly (**Needs PO**).
 * Each activity type draws its assets from one register (vehicles, equipment or meters) and fixes the units people
 * can enter. A backend would serve these with the factor library.
 * Pictures: 3D renders, licence and credits in public/images/sources/CREDITS.md (not shown in the app).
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

  // ── Scope 3: the value chain (upstream and downstream of your own operations) ──
  water: {
    id: "water", scope: 3, scope3Category: 1, category: "Purchased goods and services", label: "Water supply",
    plain: "Mains water bought for the building: its supply and treatment",
    evidence: "Kahramaa water bill or meter photo", assetType: "meter",
    units: [{ unit: "m³", label: "Cubic metres", basis: "volume", preferred: true }],
  },
  purchases: {
    id: "purchases", scope: 3, scope3Category: 1, category: "Purchased goods and services", label: "Purchases",
    plain: "What you spend with suppliers, such as food and drink, linen, cleaning and maintenance",
    evidence: "Purchase ledger or supplier invoices for the month", assetType: "supplier",
    units: [{ unit: "QAR", label: "Qatari riyals spent", basis: "spend", preferred: true }],
  },
  waste: {
    id: "waste", scope: 3, scope3Category: 5, category: "Waste generated in operations", label: "Waste",
    plain: "Waste collected from the site, by where it goes: landfill, recycling, compost or incineration",
    evidence: "Waste contractor's collection report or weighbridge tickets", assetType: "supplier",
    units: [{ unit: "t", label: "Tonnes collected", basis: "mass", preferred: true }],
  },
  travel: {
    id: "travel", scope: 3, scope3Category: 6, category: "Business travel", label: "Business travel",
    plain: "Flights booked for work, from your travel agency's monthly statement",
    evidence: "Travel agency statement or expense report", assetType: "supplier",
    units: [{ unit: "pkm", label: "Passenger-kilometres flown", basis: "distance", preferred: true }],
  },
};

/** Display order: Scope 1, then Scope 2, then Scope 3. */
export const activityOrder: ActivityTypeId[] = ["stationary-fuel", "vehicle", "gas", "refrigerant", "electricity", "cooling", "heat", "water", "purchases", "waste", "travel"];

