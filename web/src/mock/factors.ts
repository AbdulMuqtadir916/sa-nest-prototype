/*
 * MOCK: emission factors (kgCO₂e per unit) and the electricity averages used for estimates.
 * INVENTED DEMO VALUES, not a real factor set. Who maintains the real library is an open question (PRODUCT.md §9).
 */
import type { ActivityTypeId, EmissionFactor, EnergyIntensity, FuelType, RefrigerantType, SupplierKind, VehicleKind } from "@/types/domain";

export const FACTOR_SET = "SA Nest demo factors 2026 v1";

export const emissionFactors: EmissionFactor[] = [
  // Fuel in equipment
  { id: "ef-sf-diesel", activityTypeId: "stationary-fuel", unit: "L", fuel: "diesel", value: 2.68, set: FACTOR_SET },
  { id: "ef-sf-petrol", activityTypeId: "stationary-fuel", unit: "L", fuel: "petrol", value: 2.31, set: FACTOR_SET },
  // Vehicles by fuel (preferred)
  { id: "ef-v-diesel-l", activityTypeId: "vehicle", unit: "L", fuel: "diesel", value: 2.68, set: FACTOR_SET },
  { id: "ef-v-petrol-l", activityTypeId: "vehicle", unit: "L", fuel: "petrol", value: 2.31, set: FACTOR_SET },
  { id: "ef-v-cng-kg", activityTypeId: "vehicle", unit: "kg", fuel: "cng", value: 2.54, set: FACTOR_SET },
  // Vehicles by distance: an average for the vehicle type and fuel
  { id: "ef-v-car-petrol-km", activityTypeId: "vehicle", unit: "km", vehicleKind: "car", fuel: "petrol", value: 0.17, set: FACTOR_SET },
  { id: "ef-v-car-diesel-km", activityTypeId: "vehicle", unit: "km", vehicleKind: "car", fuel: "diesel", value: 0.16, set: FACTOR_SET },
  { id: "ef-v-van-petrol-km", activityTypeId: "vehicle", unit: "km", vehicleKind: "van", fuel: "petrol", value: 0.24, set: FACTOR_SET },
  { id: "ef-v-van-diesel-km", activityTypeId: "vehicle", unit: "km", vehicleKind: "van", fuel: "diesel", value: 0.23, set: FACTOR_SET },
  { id: "ef-v-truck-diesel-km", activityTypeId: "vehicle", unit: "km", vehicleKind: "truck", fuel: "diesel", value: 0.85, set: FACTOR_SET },
  { id: "ef-v-bus-diesel-km", activityTypeId: "vehicle", unit: "km", vehicleKind: "bus", fuel: "diesel", value: 1.05, set: FACTOR_SET },
  { id: "ef-v-motorbike-petrol-km", activityTypeId: "vehicle", unit: "km", vehicleKind: "motorbike", fuel: "petrol", value: 0.11, set: FACTOR_SET },
  // LPG and natural gas
  { id: "ef-gas-lpg", activityTypeId: "gas", unit: "kg", fuel: "lpg", value: 3.0, set: FACTOR_SET },
  { id: "ef-gas-ng", activityTypeId: "gas", unit: "m³", fuel: "natural-gas", value: 2.02, set: FACTOR_SET },
  // Refrigerants (global warming potential per kg released)
  { id: "ef-r-410a", activityTypeId: "refrigerant", unit: "kg", refrigerant: "R-410A", value: 2088, set: FACTOR_SET },
  { id: "ef-r-134a", activityTypeId: "refrigerant", unit: "kg", refrigerant: "R-134a", value: 1430, set: FACTOR_SET },
  { id: "ef-r-32", activityTypeId: "refrigerant", unit: "kg", refrigerant: "R-32", value: 675, set: FACTOR_SET },
  { id: "ef-r-404a", activityTypeId: "refrigerant", unit: "kg", refrigerant: "R-404A", value: 3922, set: FACTOR_SET },
  { id: "ef-r-22", activityTypeId: "refrigerant", unit: "kg", refrigerant: "R-22", value: 1810, set: FACTOR_SET },
  // Purchased energy (location-based)
  { id: "ef-elec-qa", activityTypeId: "electricity", unit: "kWh", value: 0.45, set: FACTOR_SET },
  { id: "ef-cool-qa", activityTypeId: "cooling", unit: "TRh", value: 0.65, set: FACTOR_SET },
  { id: "ef-heat-qa", activityTypeId: "heat", unit: "kWh", value: 0.2, set: FACTOR_SET },
  // Scope 3 · Cat 1: water supply and treatment
  { id: "ef-water", activityTypeId: "water", unit: "m³", value: 0.34, set: FACTOR_SET },
  // Scope 3 · Cat 1: spend-based, by what was bought (kgCO₂e per QAR)
  { id: "ef-spend-food", activityTypeId: "purchases", unit: "QAR", supplierKind: "spend-food", value: 0.16, set: FACTOR_SET },
  { id: "ef-spend-goods", activityTypeId: "purchases", unit: "QAR", supplierKind: "spend-goods", value: 0.11, set: FACTOR_SET },
  { id: "ef-spend-services", activityTypeId: "purchases", unit: "QAR", supplierKind: "spend-services", value: 0.05, set: FACTOR_SET },
  // Scope 3 · Cat 5: waste, by treatment (kgCO₂e per tonne)
  { id: "ef-waste-landfill", activityTypeId: "waste", unit: "t", supplierKind: "waste-landfill", value: 520, set: FACTOR_SET },
  { id: "ef-waste-recycling", activityTypeId: "waste", unit: "t", supplierKind: "waste-recycling", value: 21, set: FACTOR_SET },
  { id: "ef-waste-compost", activityTypeId: "waste", unit: "t", supplierKind: "waste-compost", value: 9, set: FACTOR_SET },
  { id: "ef-waste-incineration", activityTypeId: "waste", unit: "t", supplierKind: "waste-incineration", value: 210, set: FACTOR_SET },
  // Scope 3 · Cat 6: business travel
  { id: "ef-travel-flight", activityTypeId: "travel", unit: "pkm", value: 0.15, set: FACTOR_SET },
];

/**
 * The factor for an activity in a unit: the most specific match on fuel, refrigerant and vehicle kind wins.
 * A backend would do this lookup; it lives here so the mock stays self-contained.
 */
export function findFactor(activityTypeId: ActivityTypeId, unit: string, match: { fuel?: FuelType; refrigerant?: RefrigerantType; vehicleKind?: VehicleKind; supplierKind?: SupplierKind } = {}): EmissionFactor | undefined {
  const candidates = emissionFactors.filter(f =>
    f.activityTypeId === activityTypeId && f.unit === unit &&
    (!f.fuel || f.fuel === match.fuel) && (!f.refrigerant || f.refrigerant === match.refrigerant) && (!f.vehicleKind || f.vehicleKind === match.vehicleKind) &&
    (!f.supplierKind || f.supplierKind === match.supplierKind));
  const specificity = (f: EmissionFactor) => Number(Boolean(f.fuel)) + Number(Boolean(f.refrigerant)) + Number(Boolean(f.vehicleKind)) + Number(Boolean(f.supplierKind));
  return candidates.sort((a, b) => specificity(b) - specificity(a))[0];
}

/** Average electricity use per m² per month, by facility type: estimate = floor area × this (PRODUCT.md §5). */
export const energyIntensity: EnergyIntensity[] = [
  { facilityType: "Hotel", kWhPerM2Month: 2.0, set: FACTOR_SET },
  { facilityType: "Hospital", kWhPerM2Month: 3.2, set: FACTOR_SET },
  { facilityType: "Office", kWhPerM2Month: 1.4, set: FACTOR_SET },
  { facilityType: "Mall", kWhPerM2Month: 2.6, set: FACTOR_SET },
  { facilityType: "Warehouse", kWhPerM2Month: 0.8, set: FACTOR_SET },
];

/** Estimated kWh for one month, or undefined when the facility has no floor area or type average. */
export function estimateElectricity(facilityType: string, areaM2: number): number | undefined {
  const avg = energyIntensity.find(e => e.facilityType === facilityType);
  return avg && areaM2 > 0 ? Math.round(avg.kWhPerM2Month * areaM2) : undefined;
}
