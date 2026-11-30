"use client";

/*
 * Add a new vehicle, equipment, meter, or (Scope 3) supplier or contract without leaving the Add flow (PRODUCT.md §4).
 * Asks only what the factor needs: the kind (by picture), the fuel or refrigerant, and for vehicles whether
 * they usually report litres or kilometres. Saved to the facility's register, then straight on to "How much".
 */
import { useState } from "react";
import { Button, Input, PictureRadio, SegmentedControl, Select } from "@/components/ui";
import { addAsset } from "@/lib/assets";
import { fuelLabels, kindsOf, meterSuppliers, refrigerantTypes } from "@/mock";
import type { ActivityType, Asset, AssetKind, Facility, FuelType, RefrigerantType, User } from "@/types/domain";
import { kindPicture } from "./asset-picture";
import styles from "./add-data.module.css";

/** Which kinds make sense for each activity, and which fuels. */
const KINDS: Partial<Record<ActivityType["id"], AssetKind[]>> = {
  "stationary-fuel": ["generator", "boiler"],
  gas: ["cooker", "boiler"],
  refrigerant: ["chiller", "ac-unit", "fridge"],
  purchases: ["spend-food", "spend-goods", "spend-services"],
  waste: ["waste-landfill", "waste-recycling", "waste-compost", "waste-incineration"],
  travel: ["travel-agency"],
};
/** The question above the kind pictures. */
const KIND_QUESTION: Partial<Record<ActivityType["id"], string>> = {
  purchases: "What do you buy from them?",
  waste: "Where does this waste go?",
};
const FUELS: Partial<Record<ActivityType["id"], FuelType[]>> = {
  vehicle: ["petrol", "diesel", "cng"],
  "stationary-fuel": ["diesel", "petrol"],
  gas: ["lpg", "natural-gas"],
};
const NOUN = { vehicle: "vehicle", equipment: "equipment", meter: "meter", supplier: "supplier" } as const;
/** "a new vehicle", "new equipment" (equipment is uncountable), "a new meter", "a new supplier or contract". */
const A_NEW = { vehicle: "a new vehicle", equipment: "new equipment", meter: "a new meter", supplier: "a new supplier or contract" } as const;
const CODE_LABEL = { vehicle: "Plate number", equipment: "Equipment ID", meter: "Meter number", supplier: "Account or contract number" } as const;
const CODE_HINT = { vehicle: "QA-5122", equipment: "DG-004", meter: "MTR-004", supplier: "WC-2207" } as const;
const NAME_HINT: Record<string, string> = { vehicle: "Delivery truck 03", equipment: "Backup generator", meter: "Main electricity meter", water: "Main water meter",
  purchases: "Food and beverage suppliers", waste: "General waste: Ecoserv", travel: "Corporate travel agency" };

export function NewAssetForm({ facility, activity, user, onCreated, onCancel, initial, variant = "card", submitLabel }: {
  facility: Facility; activity: ActivityType; user: User;
  /** Pre-filled from an imported row the register doesn't know. */
  initial?: { name?: string; code?: string; unit?: string };
  /** "card" sits inside a flow step with its own heading; "plain" sits in a dialog that already says what it is. */
  variant?: "card" | "plain";
  submitLabel?: string;
  onCreated: (asset: Asset) => void; onCancel: () => void;
}) {
  const type = activity.assetType;
  const kinds = type === "vehicle" ? kindsOf("vehicle").map(k => k.kind) : type === "meter" ? [activity.id as AssetKind] : KINDS[activity.id] ?? [];
  const fuels = FUELS[activity.id] ?? [];
  const [name, setName] = useState(initial?.name ?? "");
  const [code, setCode] = useState(initial?.code ?? "");
  const [kind, setKind] = useState<AssetKind>(kinds[0]);
  const [fuel, setFuel] = useState<FuelType | undefined>(fuels[0]);
  const [refrigerant, setRefrigerant] = useState<RefrigerantType>("R-410A");
  const [supplier, setSupplier] = useState(activity.id === "cooling" ? "Qatar Cool" : "Kahramaa");
  const nameHint = NAME_HINT[activity.id] ?? NAME_HINT[type];
  const [unit, setUnit] = useState(initial?.unit === "km" ? "km" : "L");
  const [error, setError] = useState<string>();

  function save() {
    const result = addAsset(user, {
      facilityId: facility.id, type, name, code, kind, uses: [activity.id],
      fuel: fuels.length ? fuel : undefined,
      refrigerant: activity.id === "refrigerant" ? refrigerant : undefined,
      supplier: type === "meter" ? supplier : undefined,
      defaultUnit: type === "vehicle" ? unit : activity.id === "gas" ? (fuel === "natural-gas" ? "m³" : "kg") : undefined,
    });
    if (!result.ok) { setError(result.error); return; }
    onCreated(result.asset);
  }

  return <section className={styles.newAsset} data-variant={variant} aria-label={`Add ${A_NEW[type]}`}>
    {variant === "card" ? <div className={styles.newAssetHead}>
      <h4>Add {A_NEW[type]} at {facility.name}</h4>
      <p>It&rsquo;s saved to this {facility.id === "org" ? "organisation" : "facility"}&rsquo;s register and offered again next month.</p>
    </div> : null}

    {kinds.length > 1 ? <PictureRadio label={KIND_QUESTION[activity.id] ?? (type === "vehicle" ? "What kind of vehicle?" : "What kind of equipment?")} value={kind} onValueChange={v => setKind(v as AssetKind)}
      options={kinds.map(k => ({ value: k, label: kindsOf(type).find(x => x.kind === k)?.label ?? k, ...kindPicture(k) }))} /> : null}

    <div className={styles.newAssetFields}>
      <Input label="Name" placeholder={nameHint} value={name} onChange={e => { setName(e.target.value); setError(undefined); }} autoFocus={!initial} />
      <Input label={`${CODE_LABEL[type]} (recommended)`} placeholder={CODE_HINT[type]} value={code} onChange={e => { setCode(e.target.value); setError(undefined); }} />
      {fuels.length ? <Select label="Fuel" value={fuel} onValueChange={v => setFuel(v as FuelType)} options={fuels.map(f => ({ value: f, label: fuelLabels[f] }))} /> : null}
      {activity.id === "refrigerant" ? <Select label="Refrigerant" description="On the unit's nameplate or service report" value={refrigerant} onValueChange={v => setRefrigerant(v as RefrigerantType)} options={refrigerantTypes.map(r => ({ value: r, label: r }))} /> : null}
      {type === "meter" ? <Select label="Supplier" value={supplier} onValueChange={setSupplier} options={meterSuppliers.map(s => ({ value: s, label: s }))} /> : null}
    </div>

    {type === "vehicle" ? <div className={styles.unitChoice}>
      <span className={styles.fieldLabel}>Usually reported in</span>
      <SegmentedControl label="Usually reported in" value={unit} onValueChange={setUnit} options={activity.units.map(u => ({ value: u.unit, label: u.preferred ? `${u.label} (recommended)` : u.label }))} />
      <small>Litres from fuel cards are more accurate. Kilometres use an average for this kind of vehicle. You can switch each month.</small>
    </div> : null}

    {error ? <p className={styles.error} role="alert">{error}</p> : null}
    <div className={styles.newAssetActions}>
      <Button variant="ghost" onClick={onCancel}>Cancel</Button>
      <Button variant="primary" onClick={save}>{submitLabel ?? `Add ${NOUN[type]} and continue`}</Button>
    </div>
  </section>;
}
