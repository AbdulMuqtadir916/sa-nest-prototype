"use client";

/*
 * Import Scope 1, 2 or 3 data from a spreadsheet, in a full-view modal (specs/add-data-flow.md §Import, v2).
 *   1 Template   one row per asset: activity, asset ID, name, plate / ID, unit (vehicles: L or km), month (real CSV)
 *   2 Upload     the filled file (or a sample file in the prototype)
 *   3 Review     every row: ready · skipped (already submitted: edit it instead, so the change has a reason) ·
 *                a problem in plain words (unit not accepted) · an asset the register doesn't know yet:
 *                Org Admins add it right there (same form as the Add flow), everyone else is told to ask them
 *   4 Imported   what was saved
 * Rows are simulated from mock data; parsing a real file comes with the backend.
 */
import { useMemo, useState } from "react";
import { ArrowLeft, CircleCheck, Download, FileSpreadsheet, Plus } from "lucide-react";
import { Badge, Button, EmissionValue, FileDropzone, FullViewModal, ScopeTag, Stepper, formatAmount, formatQuantity } from "@/components/ui";
import { activityTypes } from "@/mock";
import { useAssets } from "@/lib/assets";
import { saveRecord } from "@/lib/records";
import { can } from "@/lib/roles";
import { factorFor, periodFor, progressOf, useSources, type Source } from "@/lib/sources";
import type { ActivityTypeId, Facility, Scope, User } from "@/types/domain";
import { SCOPE_TITLE } from "./activity-picture";
import { FacilityContext, locationOf } from "./facility-context";
import { NewAssetForm } from "./new-asset-form";
import { SourceImage } from "./source-card";
import styles from "./add-data.module.css";

type Step = "template" | "upload" | "review" | "done";
type RowState = "ready" | "skipped" | "problem" | "unknown";

/** A row as read from the file. */
interface FileRow { line: number; activityTypeId: ActivityTypeId; name: string; code?: string; unit: string; value: number }
/** A row after checking it against the register. */
interface Row extends FileRow { source?: Source; state: RowState; message?: string }

/** The one row in the sample file that isn't in the register yet, per scope (and for the fleet). */
function unknownRow(facility: Facility, scope: Scope, line: number): FileRow {
  if (scope === 2) return { line, activityTypeId: "electricity", name: "Annex electricity meter", code: "MTR-0A9", unit: "kWh", value: 4200 };
  if (facility.id === "org") return { line, activityTypeId: "vehicle", name: "Delivery truck 04", code: "QA-5130", unit: "L", value: 280 };
  return { line, activityTypeId: "stationary-fuel", name: "Laundry boiler", code: "BL-01", unit: "L", value: 640 };
}

const allowedUnits = (s: Source) => (s.asset?.type === "vehicle" ? s.type.units.map(u => u.unit) : [s.unit]);

export function ImportFlow({ open, onOpenChange, facility, scope, month, user }: {
  open: boolean; onOpenChange: (open: boolean) => void; facility: Facility; scope: Scope; month: string; user: User;
}) {
  const period = periodFor(month);
  const allSources = useSources(facility.id, period.id);
  const assets = useAssets();
  const canAddAsset = can(user, "asset.add", facility.id);
  const [step, setStep] = useState<Step>("template");
  const [fileName, setFileName] = useState<string | null>(null);
  const [addingLine, setAddingLine] = useState<number | null>(null);
  const [imported, setImported] = useState<Row[]>([]);
  const sources = useMemo(() => allSources.filter(s => s.scope === scope && !s.notApplicable), [allSources, scope]);
  const progress = progressOf(allSources);

  // Simulated file contents: a value per asset (in the unit it usually reports), one unit typo when there's more than
  // one value to import, and one asset the register doesn't know. Frozen when the file is chosen, like a real upload.
  const fileRows: FileRow[] = useMemo(() => {
    if (!fileName) return [];
    const missing = sources.filter(s => !s.current);
    const typo = missing.length > 1 ? missing[0].id : undefined;
    const rows: FileRow[] = sources.map((s, i) => ({
      line: i + 2, activityTypeId: s.activityTypeId, name: s.name, code: s.code,
      unit: s.id === typo ? (s.unit === "L" ? "gal" : `${s.unit}s`) : s.unit,
      value: s.current ? s.current.value : Math.max(1, Math.round((s.lastMonth || 100) * 1.03)),
    }));
    return [...rows, unknownRow(facility, scope, rows.length + 2)];
    // Only re-read when a new file is chosen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileName]);

  // Check every row against the register as it is now (an asset added during review resolves its row).
  const rows: Row[] = fileRows.map(r => {
    const asset = assets.find(a => a.facilityId === facility.id && !a.archived && a.uses.includes(r.activityTypeId)
      && (r.code ? a.code?.toLowerCase() === r.code.toLowerCase() : a.name === r.name));
    const source = asset ? allSources.find(s => s.asset?.id === asset.id && s.activityTypeId === r.activityTypeId) : undefined;
    if (!source) return { ...r, state: "unknown", message: canAddAsset
      ? `Not in ${facility.name}'s register yet. Add it to import this row.`
      : `${r.name}${r.code ? ` (${r.code})` : ""} isn't in ${facility.name}'s register. Ask your Org Admin to add it, then import again.` };
    if (source.current) return { ...r, source, state: "skipped", message: "Already submitted this month. Edit it instead, so the change has a reason." };
    if (!allowedUnits(source).includes(r.unit)) return { ...r, source, state: "problem", message: `"${r.unit}" isn't accepted for ${source.name}. Use ${allowedUnits(source).join(" or ")}.` };
    return { ...r, source, state: "ready" };
  });
  const ready = rows.filter(r => r.state === "ready");
  const tonnesOfRow = (r: Row) => (r.source ? (r.value * factorFor(r.source, r.unit)) / 1000 : 0);

  const stepIndex = { template: 0, upload: 1, review: 2, done: 3 }[step];
  const steps = [
    { id: "template", label: "Get the template", description: "Pre-filled with your assets" },
    { id: "upload", label: "Upload your file", description: fileName ?? "CSV or Excel" },
    { id: "review", label: "Review rows", description: step === "review" || step === "done" ? `${ready.length} ready` : undefined },
  ];

  function downloadTemplate() {
    const header = ["activity", "asset_id", "asset", "plate_or_id", "unit", "allowed_units", "month", "quantity", "evidence"];
    const lines = [header, ...sources.map(s => [s.type.label, s.asset?.id ?? s.id, s.name, s.code ?? "", s.unit, allowedUnits(s).join(" or "), period.id, "", ""])];
    const csv = lines.map(l => l.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url; a.download = `${facility.name.toLowerCase().replace(/\s+/g, "-")}-scope-${scope}-${period.id}.csv`;
    a.click(); URL.revokeObjectURL(url);
  }

  function importReady() {
    ready.forEach(r => {
      if (!r.source?.asset) return;
      saveRecord({ facilityId: facility.id, assetId: r.source.asset.id, activityTypeId: r.activityTypeId, period: period.id,
        version: { value: r.value, unit: r.unit, basis: "actual", by: user.name, note: `Imported from ${fileName}, row ${r.line}` } });
    });
    setImported(ready); setStep("done");
  }

  const aside = <>
    <FacilityContext variant="panel" facility={facility} month={month} progress={progress} />
    <div className={styles.asideSteps}><Stepper steps={steps} current={stepIndex} orientation="vertical" label="Import steps" onStepSelect={i => { if (i < stepIndex && step !== "done") setStep((["template", "upload", "review"] as Step[])[i]); }} /></div>
    <div className={styles.asideScope}><ScopeTag scope={scope} /><span>{SCOPE_TITLE[scope]}</span></div>
  </>;

  const badge = (state: RowState) => state === "ready" ? <Badge tone="success" size="sm">Ready</Badge>
    : state === "skipped" ? <Badge size="sm">Skipped</Badge>
    : state === "unknown" ? <Badge tone={canAddAsset ? "info" : "danger"} size="sm">{canAddAsset ? "New asset" : "Not in register"}</Badge>
    : <Badge tone="danger" size="sm">Problem</Badge>;

  return <FullViewModal open={open} onOpenChange={onOpenChange} title={`Import Scope ${scope} data`} description={`${facility.name} · ${locationOf(facility)} · ${month}`} aside={aside}>
    <div className={styles.flow}>
      {step === "template" ? <section className={styles.stepBody}>
        <h3 className={styles.stepTitle}>Start from the template</h3>
        <p className={styles.lead}>One row per asset at {facility.name}, with its ID and unit. Fill in the quantity for {month}; add evidence file names if you have them. Vehicles can be in litres or kilometres.</p>
        <ul className={styles.templateList}>
          {sources.map(s => <li key={s.id}><SourceImage kind={s.activityTypeId} size={40} /><span><b>{s.name}</b><small>{[s.type.label, s.code, allowedUnits(s).join(" or ")].filter(Boolean).join(" · ")}</small></span></li>)}
        </ul>
        {canAddAsset ? <p className={styles.muted}>Something new in the file? Add a row with its activity, name and plate or ID: you can add it to the register when you review.</p> : null}
        <div className={styles.actions}>
          <Button variant="secondary" onClick={downloadTemplate}><Download size={15} />Download template (CSV)</Button>
          <span className={styles.spacer} />
          <Button variant="primary" onClick={() => setStep("upload")}>I have my file</Button>
        </div>
      </section> : null}

      {step === "upload" ? <section className={styles.stepBody}>
        <h3 className={styles.stepTitle}>Upload your file</h3>
        <FileDropzone label="Spreadsheet" description="CSV or Excel, one row per asset" accept=".csv,.xlsx" multiple={false} maxFiles={1} onFilesChange={files => setFileName(files[0]?.name ?? null)} />
        <button type="button" className={styles.link} onClick={() => setFileName(`sample-scope-${scope}.csv`)}><FileSpreadsheet size={14} aria-hidden="true" /> Use a sample file instead</button>
        <div className={styles.actions}>
          <Button variant="ghost" onClick={() => setStep("template")}><ArrowLeft size={15} />Back</Button>
          <span className={styles.spacer} />
          <Button variant="primary" disabled={!fileName} onClick={() => setStep("review")}>Check the rows</Button>
        </div>
      </section> : null}

      {step === "review" ? <section className={styles.stepBody}>
        <h3 className={styles.stepTitle}>{ready.length} {ready.length === 1 ? "row is" : "rows are"} ready to import</h3>
        <p className={styles.lead}>From {fileName}. Only ready rows are imported; fix the others in the file and import again.</p>
        <ul className={styles.reviewList}>
          {rows.map(r => <li key={r.line} data-state={r.state}>
            <div className={styles.reviewRow}>
              <span className={styles.reviewLine}>Row {r.line}</span>
              <SourceImage kind={r.activityTypeId} size={36} />
              <span className={styles.reviewMain}>
                <b>{r.name}{r.code ? <span className={styles.reviewCode}> · {r.code}</span> : null}</b>
                <small className="num">{activityTypes[r.activityTypeId].label} · {formatQuantity(r.value)} {r.unit}{r.state === "ready" ? ` · ${formatAmount(tonnesOfRow(r), 2)} tCO₂e` : ""}</small>
                {r.message ? <small>{r.message}</small> : null}
              </span>
              {badge(r.state)}
              {r.state === "unknown" && canAddAsset && addingLine !== r.line
                ? <Button variant="secondary" size="sm" onClick={() => setAddingLine(r.line)}><Plus size={14} />Add as new asset</Button> : null}
            </div>
            {r.state === "unknown" && canAddAsset && addingLine === r.line
              ? <NewAssetForm facility={facility} activity={activityTypes[r.activityTypeId]} user={user} initial={{ name: r.name, code: r.code, unit: r.unit }}
                  onCreated={() => setAddingLine(null)} onCancel={() => setAddingLine(null)} /> : null}
          </li>)}
        </ul>
        <div className={styles.actions}>
          <Button variant="ghost" onClick={() => setStep("upload")}><ArrowLeft size={15} />Back</Button>
          <span className={styles.spacer} />
          <Button variant="primary" disabled={!ready.length} onClick={importReady}>Import {ready.length} {ready.length === 1 ? "row" : "rows"}</Button>
        </div>
      </section> : null}

      {step === "done" ? <section className={styles.done} aria-live="polite">
        <span className={styles.doneIcon}><CircleCheck size={32} aria-hidden="true" /></span>
        <h3>{imported.length} {imported.length === 1 ? "value" : "values"} imported</h3>
        <p>{imported.map(r => r.name).join(", ") || "Nothing new to import"} · {facility.name}, {month}</p>
        <EmissionValue value={imported.reduce((sum, r) => sum + tonnesOfRow(r), 0)} decimals={2} size="lg" basis={`${progress.done} of ${progress.total} sources now submitted`} />
        <div className={styles.doneActions}><Button variant="primary" onClick={() => onOpenChange(false)}>Done</Button></div>
      </section> : null}
    </div>
  </FullViewModal>;
}
