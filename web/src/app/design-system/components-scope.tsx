"use client";

/* Components, part 3: the building blocks of the Scope 1 and 2 flow (assets inside the flow). Live mock data. */
import { useState } from "react";
import { AssetPicker, EstimatedBadge, PictureRadio, PictureTile, StatusBadge, TaskColumns, formatAmount, type AssetOption, type TaskItem } from "@/components/ui";
import { kindPicture } from "@/components/sa-nest/add-data/asset-picture";
import { activityTypes, assetsAt, currentPeriodId, kindLabel, kindsOf } from "@/mock";
import { tasksOf, tonnesOf, useSources, type Source } from "@/lib/sources";
import { Caption, Demo, DocSection, Row } from "./doc-ui";
import styles from "./ds.module.css";

const fleet: AssetOption[] = assetsAt("org").map(a => ({
  value: a.id, name: a.name, code: a.code, detail: `${kindLabel(a.kind)} · reports in ${a.defaultUnit === "km" ? "km" : "litres"}`, ...kindPicture(a.kind),
}));

const toTask = (s: Source): TaskItem => ({
  id: s.id, name: s.name, code: s.code, src: s.type.image,
  detail: s.current ? `${formatAmount(s.current.value, 0)} ${s.current.unit} · ${formatAmount(tonnesOf(s), 2)} tCO₂e` : `Last month ${formatAmount(s.lastMonth, 0)} ${s.unit}`,
  badges: s.current?.basis === "estimated" ? <EstimatedBadge /> : undefined,
});

export function ComponentsScope() {
  const [vehicleKind, setVehicleKind] = useState("van");
  const [equipmentKind, setEquipmentKind] = useState("generator");
  const [vehicle, setVehicle] = useState<string>();
  const [vehicle2, setVehicle2] = useState<string>("a-org-van");
  const [added, setAdded] = useState(0);
  const doha = tasksOf(useSources("f1", currentPeriodId), 1);
  const wakrah = tasksOf(useSources("f3", currentPeriodId), 2);

  return <DocSection id="scope-blocks" title="Scope 1 and 2 building blocks" lead="Assets are picked or added inside the Scope 1 and 2 flow, never in a separate setup step. Pictures make them recognisable; codes make them exact.">
    <Demo name="PictureTile" source="sa-nest" importName="PictureTile" notes={{ do: ["NVIDIA render when there is one, a Lucide icon on the same tile when not", "Always next to a name: the tile is decorative"] }}>
      <Row>
        <PictureTile src={activityTypes.electricity.image} size={56} />
        <PictureTile src={activityTypes["stationary-fuel"].image} size={56} />
        <PictureTile {...kindPicture("truck")} size={56} />
        <PictureTile {...kindPicture("generator")} size={56} />
        <PictureTile {...kindPicture("chiller")} size={56} muted />
      </Row>
      <Caption>Last tile: muted, for not applicable.</Caption>
    </Demo>

    <Demo name="EstimatedBadge" source="sa-nest" importName="EstimatedBadge" notes={{ do: ["Next to every estimated value: cards, tables, totals", "Tooltip says what it's based on and to replace it with the bill"], dont: ["Hide an estimate inside a total without saying so"] }}>
      <Row><span className="num">28,000 kWh</span><EstimatedBadge /><StatusBadge status="revised" /></Row>
    </Demo>

    <Demo name="PictureRadio · vehicle type" source="sa-nest" importName="PictureRadio" wide notes={{ do: ["Choosing a type by picture: vehicle, equipment", "Sets the factor for distance-based vehicles"], dont: ["More than 8 options: use a Select"] }}>
      <PictureRadio label="What kind of vehicle?" value={vehicleKind} onValueChange={setVehicleKind}
        options={kindsOf("vehicle").map(k => ({ value: k.kind, label: k.label, description: k.plain, ...kindPicture(k.kind) }))} />
    </Demo>
    <Demo name="PictureRadio · equipment type" source="sa-nest" importName="PictureRadio" wide>
      <PictureRadio label="What kind of equipment?" value={equipmentKind} onValueChange={setEquipmentKind}
        options={kindsOf("equipment").map(k => ({ value: k.kind, label: k.label, ...kindPicture(k.kind) }))} />
    </Demo>

    <Demo name="AssetPicker · Org Admin" source="sa-nest" importName="AssetPicker" notes={{ do: ["Picture, name, code and a short detail per option", "\"+ Add a new …\" only for people who can add assets (can(user, \"asset.add\"))"] }}>
      <div className={styles.formCol}>
        <AssetPicker label="Which vehicle?" placeholder="Choose a vehicle" options={fleet} value={vehicle} onValueChange={setVehicle}
          addLabel="Add a new vehicle" onAddNew={() => setAdded(n => n + 1)} />
        {added ? <Caption>&ldquo;Add a new vehicle&rdquo; opens the inline form in the Add flow (Phase 4). Clicked {added}×.</Caption> : null}
      </div>
    </Demo>
    <Demo name="AssetPicker · Engineer" source="sa-nest" importName="AssetPicker" notes={{ do: ["No add action: tell people who can add it"] }}>
      <div className={styles.formCol}>
        <AssetPicker label="Which vehicle?" options={fleet} value={vehicle2} onValueChange={setVehicle2} askHint="Not listed? Ask your Org Admin to add it." />
      </div>
    </Demo>

    <Demo name="TaskColumns · can add" source="sa-nest" importName="TaskColumns" wide notes={{ do: ["The month's to-do for a scope or activity: needs data, then done, with counts", "Needs data shows last month as a guide, never 0"] }}>
      <TaskColumns needsData={doha.needsData.map(toTask)} done={doha.done.map(toTask)} onAdd={() => undefined} onEdit={() => undefined} />
      <Caption>Doha Hotel, Scope 1, November 2026 (live from the records store).</Caption>
    </Demo>
    <Demo name="TaskColumns · read-only, with an estimate" source="sa-nest" importName="TaskColumns" wide notes={{ do: ["Managers and CXOs see the same columns without buttons"] }}>
      <TaskColumns needsData={wakrah.needsData.map(toTask)} done={wakrah.done.map(toTask)} />
      <Caption>Al Wakrah Hotel, Scope 2: electricity is estimated this month.</Caption>
    </Demo>
  </DocSection>;
}
