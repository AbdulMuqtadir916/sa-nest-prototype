/*
 * MOCK: the kinds of vehicle, equipment and meter people can pick when an Org Admin adds an asset,
 * and the fuel and refrigerant choices. A backend would serve these with the factor library.
 */
import type { AssetKind, AssetType, FuelType, RefrigerantType } from "@/types/domain";

export interface AssetKindInfo { kind: AssetKind; type: AssetType; label: string; plain: string }

export const assetKinds: AssetKindInfo[] = [
  { kind: "car", type: "vehicle", label: "Car", plain: "Saloon, SUV or pickup" },
  { kind: "van", type: "vehicle", label: "Van", plain: "Shuttle or delivery van" },
  { kind: "truck", type: "vehicle", label: "Truck", plain: "Heavy goods vehicle" },
  { kind: "bus", type: "vehicle", label: "Bus", plain: "Staff or guest bus" },
  { kind: "motorbike", type: "vehicle", label: "Motorbike", plain: "Courier or patrol bike" },
  { kind: "forklift", type: "vehicle", label: "Forklift", plain: "Diesel or LPG forklift" },
  { kind: "generator", type: "equipment", label: "Generator", plain: "Backup or prime power" },
  { kind: "boiler", type: "equipment", label: "Boiler", plain: "Hot water or steam" },
  { kind: "chiller", type: "equipment", label: "Chiller", plain: "Central cooling plant" },
  { kind: "ac-unit", type: "equipment", label: "AC unit", plain: "Split or packaged unit" },
  { kind: "cooker", type: "equipment", label: "Cookers", plain: "Kitchen ranges and ovens" },
  { kind: "fridge", type: "equipment", label: "Cold room or fridge", plain: "Commercial refrigeration" },
  { kind: "electricity", type: "meter", label: "Electricity meter", plain: "Billed by Kahramaa" },
  { kind: "cooling", type: "meter", label: "Cooling meter", plain: "District cooling, e.g. Qatar Cool" },
  { kind: "heat", type: "meter", label: "Heat or steam meter", plain: "Bought heat or steam" },
  { kind: "water", type: "meter", label: "Water meter", plain: "Mains water, billed by Kahramaa" },
  // Scope 3: suppliers and contracts
  { kind: "spend-food", type: "supplier", label: "Food and drink", plain: "F&B suppliers, catering" },
  { kind: "spend-goods", type: "supplier", label: "Goods", plain: "Linen, amenities, cleaning supplies, equipment" },
  { kind: "spend-services", type: "supplier", label: "Services", plain: "Maintenance, security, laundry, IT" },
  { kind: "waste-landfill", type: "supplier", label: "To landfill", plain: "General waste" },
  { kind: "waste-recycling", type: "supplier", label: "Recycled", plain: "Cardboard, plastic, glass, metal" },
  { kind: "waste-compost", type: "supplier", label: "Composted", plain: "Food and garden waste" },
  { kind: "waste-incineration", type: "supplier", label: "Incinerated", plain: "Clinical or hazardous waste" },
  { kind: "travel-agency", type: "supplier", label: "Travel agency", plain: "Flights booked for work" },
];

export const kindsOf = (type: AssetType) => assetKinds.filter(k => k.type === type);
export const kindLabel = (kind: AssetKind) => assetKinds.find(k => k.kind === kind)?.label ?? kind;

export const fuelLabels: Record<FuelType, string> = { diesel: "Diesel", petrol: "Petrol", lpg: "LPG", "natural-gas": "Natural gas", cng: "CNG" };
export const refrigerantTypes: RefrigerantType[] = ["R-410A", "R-134a", "R-32", "R-404A", "R-22"];

/** Where people pick a supplier for a new meter. */
export const meterSuppliers = ["Kahramaa", "Qatar Cool", "Marafeq Qatar", "Other"];

/** The register each asset type belongs to, in words. */
export const registerLabel: Record<AssetType, string> = { vehicle: "Vehicles", equipment: "Equipment", meter: "Meters", supplier: "Suppliers and contracts" };
