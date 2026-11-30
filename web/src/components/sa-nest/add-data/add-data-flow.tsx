"use client";

/*
 * Add Scope 1, 2 or 3 data (specs/add-data-flow.md v2), in a full-view modal. Assets live inside the flow.
 *   Left:  the facility (name, type, location, people, progress) and the steps. Always visible.
 *   Right: the current step.
 *     1 Facility   skipped when it's already known
 *     2 What       activity types by picture (fuel in equipment, vehicles, refrigerant… electricity), missing first
 *     3 Which one  the asset, picked from the register by picture and ID; Org Admins can add a new one inline.
 *                  Skipped when there is only one and the person can't add more.
 *     4 How much   unit fixed by the asset (vehicles: litres or km), last month beside it, live tCO₂e, evidence;
 *                  electricity can be estimated from floor area; editing adds a version with a reason
 *     5 Saved      summary, and straight on to the next missing source
 */
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CircleCheck, MapPin, Plus } from "lucide-react";
import {
  Alert, AssetPicker, Badge, Button, Checkbox, CompletenessMeter, EmissionValue, EmptyState, EstimatedBadge, FileDropzone, FullViewModal, Input,
  RadioCards, ScopeTag, SegmentedControl, StatusBadge, Stepper, Textarea, formatAmount, formatQuantity, type AssetOption,
} from "@/components/ui";
import { activityOrder, activityTypes, energyIntensity, estimateElectricity } from "@/mock";
import { saveRecord } from "@/lib/records";
import { can } from "@/lib/roles";
import { factorFor, periodFor, progressOf, useSources, useSourcesByFacility, type Source } from "@/lib/sources";
import type { ActivityType, ActivityTypeId, Facility, Scope, User } from "@/types/domain";
import { kindPicture } from "./asset-picture";
import { FacilityContext, locationOf } from "./facility-context";
import { NewAssetForm } from "./new-asset-form";
import { SourceImage } from "./source-card";
import styles from "./add-data.module.css";

type Step = "facility" | "what" | "which" | "amount" | "done";
export { SCOPE_TITLE } from "./activity-picture";
import { SCOPE_TITLE, activityPicture } from "./activity-picture";
const ASSET_NOUN = { vehicle: "vehicle", equipment: "equipment", meter: "meter", supplier: "supplier or contract" } as const;

export interface AddDataStart { facilityId?: string; sourceId?: string }

interface Saved { name: string; value: number; unit: string; tonnes: number; estimated: boolean }

export function AddDataFlow({ open, onOpenChange, facilities, month, start, scope, user }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Facilities this person may add data for. */
  facilities: Facility[];
  month: string;
  start: AddDataStart;
  /** Limit the flow to one scope (opened from that scope's view). */
  scope?: Scope;
  user: User;
}) {
  const period = periodFor(month);
  const firstFacility = start.facilityId ?? (facilities.length === 1 ? facilities[0].id : undefined);
  const [facilityId, setFacilityId] = useState<string | undefined>(firstFacility);
  const [activityId, setActivityId] = useState<ActivityTypeId>();
  const [sourceId, setSourceId] = useState<string | undefined>(start.sourceId);
  const [step, setStep] = useState<Step>(start.sourceId ? "amount" : firstFacility ? "what" : "facility");
  const [addingAsset, setAddingAsset] = useState(false);
  /** "Add new equipment or meter": the next activity picked starts a new asset instead of choosing an existing one. */
  const [newMode, setNewMode] = useState(false);
  const [saved, setSaved] = useState<Saved | null>(null);

  const facility = facilities.find(f => f.id === facilityId);
  const allSources = useSources(facilityId, period.id);
  const byFacility = useSourcesByFacility(useMemo(() => facilities.map(f => f.id), [facilities]), period.id);
  const source = allSources.find(s => s.id === sourceId);
  const activity = activityId ? activityTypes[activityId] : source?.type;
  const progress = progressOf(allSources);
  const nextMissing = progress.missing.find(s => s.id !== sourceId && (!scope || s.scope === scope));
  const canAddAsset = facility ? can(user, "asset.add", facility.id) : false;

  // What can be reported here: activity types with assets or a not-applicable reason, plus (for people who can add assets:
  // Org Admins, and Engineers at their own facilities) the rest, which they start by adding an asset. Missing first, then done, then empty, then not applicable.
  const activities = activityOrder
    .filter(id => !scope || activityTypes[id].scope === scope)
    .map(id => {
      const list = allSources.filter(s => s.activityTypeId === id);
      const sources = list.filter(s => !s.notApplicable);
      return { type: activityTypes[id], sources, missing: sources.filter(s => !s.current).length, na: list.find(s => s.notApplicable)?.notApplicable };
    })
    .filter(a => a.na || a.sources.length || canAddAsset)
    .sort((a, b) => rankActivity(a) - rankActivity(b));
  const sourcesForActivity = activity ? allSources.filter(s => s.activityTypeId === activity.id && !s.notApplicable) : [];

  const stepIndex = { facility: 0, what: 1, which: 2, amount: 3, done: 4 }[step];
  const steps = [
    { id: "facility", label: "Facility", description: facility?.name ?? "Choose where" },
    { id: "what", label: "What you're reporting", description: activity?.label ?? (scope ? `Scope ${scope}` : "Scope 1 or 2") },
    { id: "which", label: "Which one", description: source ? [source.name, source.code].filter(Boolean).join(" · ") : activity ? `${addingAsset ? "New" : "Choose the"} ${ASSET_NOUN[activity.assetType]}` : undefined },
    { id: "amount", label: "How much", description: month },
  ];
  const STEP_AT: Step[] = ["facility", "what", "which", "amount"];

  function pickSource(s: Source) { setActivityId(s.activityTypeId); setSourceId(s.id); setSaved(null); setAddingAsset(false); setStep("amount"); }
  function pickActivity(type: ActivityType) {
    const list = allSources.filter(s => s.activityTypeId === type.id && !s.notApplicable);
    setActivityId(type.id); setSaved(null);
    if (newMode) { setSourceId(undefined); setAddingAsset(true); setNewMode(false); setStep("which"); return; }
    if (list.length === 1 && !canAddAsset) { pickSource(list[0]); return; }
    setSourceId((list.find(s => !s.current) ?? list[0])?.id);
    setAddingAsset(list.length === 0 && canAddAsset);
    setStep("which");
  }

  const title = scope ? `Add Scope ${scope} data` : "Add data";
  const aside = <>
    {facility
      ? <FacilityContext variant="panel" facility={facility} month={month} progress={progress} onChange={facilities.length > 1 && step !== "done" ? () => setStep("facility") : undefined} />
      : <p className={styles.asideHint}>Choose the facility first. Everything you add is saved against it and its month.</p>}
    <div className={styles.asideSteps}><Stepper steps={steps} current={Math.min(stepIndex, 3)} orientation="vertical" label="Add data steps" onStepSelect={i => { if (i < stepIndex && step !== "done") setStep(STEP_AT[i]); }} /></div>
    {scope ? <div className={styles.asideScope}><ScopeTag scope={scope} /><span>{SCOPE_TITLE[scope]}</span></div> : null}
  </>;

  return <FullViewModal open={open} onOpenChange={onOpenChange} title={title} description={facility ? `${facility.name} · ${locationOf(facility)} · ${month}` : month} aside={aside}>
    <div className={styles.flow}>
      {step === "facility" ? <section className={styles.stepBody} aria-label="Choose a facility">
        <h3 className={styles.stepTitle}>Which facility is this for?</h3>
        <div className={styles.facilityList}>
          {facilities.map(f => {
            const p = progressOf(byFacility[f.id] ?? []);
            const has = (byFacility[f.id] ?? []).length > 0;
            return <button key={f.id} type="button" className={styles.facilityOption} data-selected={f.id === facilityId || undefined} onClick={() => { setFacilityId(f.id); setSourceId(undefined); setActivityId(undefined); setStep("what"); }}>
              <span className={styles.facilityName}><b>{f.name}</b><span className={styles.typeTag}>{f.type}</span></span>
              <span className={styles.facilityWhere}><MapPin size={13} aria-hidden="true" />{locationOf(f)}</span>
              {has ? <CompletenessMeter submitted={p.done} total={p.total} label={`${f.name} sources submitted`} /> : <span className={styles.muted}>Nothing set up yet</span>}
            </button>;
          })}
        </div>
      </section> : null}

      {step === "what" && facility ? <section className={styles.stepBody} aria-label="Choose what you are reporting">
        <h3 className={styles.stepTitle}>{newMode ? "What is the new one used for?" : `What are you reporting for ${month}?`}</h3>
        {newMode ? <p className={styles.stepLead}>Pick its type. You&rsquo;ll give it a name and ID next, then add this month&rsquo;s data.
          <button type="button" className={styles.addLink} onClick={() => setNewMode(false)}>Cancel</button></p> : null}
        {activities.length === 0 ? <EmptyState title="Nothing set up yet" description="Ask your Org Admin to add what this facility uses, such as a generator or an electricity meter." /> : ([1, 2, 3] as const).filter(sc => !scope || sc === scope).map(sc => {
          const list = activities.filter(a => a.type.scope === sc);
          if (!list.length) return null;
          return <div key={sc} className={styles.scopeGroup}>
            {!scope ? <div className={styles.scopeHead}><ScopeTag scope={sc} /><span>{SCOPE_TITLE[sc]}</span></div> : null}
            <div className={styles.pickGrid}>{list.map(a => {
              const state = a.na ? "not-applicable" : a.sources.length === 0 ? "empty" : a.missing ? "missing" : "submitted";
              const detail = a.na ?? (newMode ? (a.sources.length ? `Already here: ${a.sources.map(s => s.name).slice(0, 3).join(", ")}${a.sources.length > 3 ? "…" : ""}` : "None here yet")
                : a.sources.length === 0
                ? `Nothing set up yet · add the first ${ASSET_NOUN[a.type.assetType]}`
                : `${a.sources.length - a.missing} of ${a.sources.length} added · ${a.sources.map(s => s.name).slice(0, 2).join(", ")}${a.sources.length > 2 ? "…" : ""}`);
              return <button key={a.type.id} type="button" className={styles.card} data-state={newMode && !a.na ? "new" : state} disabled={Boolean(a.na)} onClick={() => pickActivity(a.type)}
                aria-label={`${a.type.label}. ${a.na ? `Not applicable: ${a.na}` : detail}`}>
                <SourceImage kind={a.type.id} size={64} muted={Boolean(a.na)} />
                <span className={styles.cardBody}>
                  <span className={styles.cardTop}><b>{a.type.label}</b></span>
                  <span className={styles.cardCategory}>{a.type.category}</span>
                  <span className={styles.cardDetail}>{detail}</span>
                </span>
                <span className={styles.cardEnd}>
                  {newMode ? null : state === "not-applicable" ? <StatusBadge status="not-applicable" /> : state === "submitted" ? <StatusBadge status="submitted" label="All in" /> : state === "missing" ? <StatusBadge status="missing" label={`${a.missing} to add`} /> : null}
                  {!a.na ? <span className={styles.cardAction}>{newMode ? "Add new" : state === "empty" ? "Set up" : "Choose"}</span> : null}
                </span>
              </button>;
            })}</div>
          </div>;
        })}
        {canAddAsset && activities.length && !newMode ? <button type="button" className={styles.addNewCard} onClick={() => setNewMode(true)}>
          <span className={styles.addNewIcon} aria-hidden="true"><Plus size={22} /></span>
          <span className={styles.cardBody}>
            <b>Add new {scope === 3 ? "meter, supplier or contract" : scope === 2 ? "meter" : scope === 1 ? "equipment or vehicle" : "equipment, vehicle, meter or supplier"}</b>
            <span className={styles.cardDetail}>{scope === 3 ? "Something that isn\u2019t listed, like a new waste contractor or a supplier you now buy from" : <>Something on site that isn&rsquo;t listed, like a second generator{scope === 1 ? "" : " or a new meter"}</>}</span>
          </span>
        </button> : null}
      </section> : null}

      {step === "which" && facility && activity ? <section className={styles.stepBody} aria-label={`Which ${ASSET_NOUN[activity.assetType]}`}>
        <div className={styles.sourceHead}>
          <SourceImage kind={activity.id} size={64} />
          <div>
            <ScopeTag scope={activity.scope} />
            <h3 className={styles.sourceName}>Which {ASSET_NOUN[activity.assetType]}?</h3>
            <p className={styles.sourcePlain}>{activity.label} · {activity.plain}</p>
          </div>
        </div>

        {addingAsset
          ? <NewAssetForm facility={facility} activity={activity} user={user}
              onCreated={asset => { setSourceId(asset.id); setAddingAsset(false); setStep("amount"); }}
              onCancel={() => { setAddingAsset(false); if (!sourcesForActivity.length) setStep("what"); }} />
          : sourcesForActivity.length
            ? <AssetPicker label={`Choose the ${ASSET_NOUN[activity.assetType]}`} placeholder={`Choose a ${ASSET_NOUN[activity.assetType]}`}
                value={sourceId} onValueChange={setSourceId} options={sourcesForActivity.map(assetOption)}
                addLabel={`Add a new ${ASSET_NOUN[activity.assetType]}`} onAddNew={canAddAsset ? () => setAddingAsset(true) : undefined}
                askHint="Not listed? Ask your Org Admin to add it." />
            : <EmptyState title={`No ${ASSET_NOUN[activity.assetType]} set up yet`} description="Ask your Org Admin to add it. Until then this stays missing, never zero." />}

        {!addingAsset && canAddAsset && sourcesForActivity.length ? <button type="button" className={styles.addLink} onClick={() => setAddingAsset(true)}>
          <Plus size={14} aria-hidden="true" />Not in the list? Add a new {ASSET_NOUN[activity.assetType]}
        </button> : null}

        {!addingAsset ? <div className={styles.actions}>
          <Button variant="ghost" onClick={() => setStep("what")}><ArrowLeft size={15} />Back</Button>
          <span className={styles.spacer} />
          <Button variant="primary" disabled={!source} onClick={() => source && pickSource(source)}>Continue<ArrowRight size={15} /></Button>
        </div> : null}
      </section> : null}

      {step === "amount" && facility && source?.asset ? <AmountStep key={source.id} source={source} facility={facility} month={month}
        onBack={() => setStep(canAddAsset || sourcesForActivity.length > 1 ? "which" : "what")}
        onSaved={input => {
          const result = saveRecord({
            facilityId: facility.id, assetId: source.asset!.id, activityTypeId: source.activityTypeId, period: period.id,
            version: { value: input.value, unit: input.unit, basis: input.basis, nothingUsed: input.nothingUsed || undefined, note: input.note || undefined, reason: input.reason || undefined, evidence: input.evidence, by: user.name },
          });
          if (!result.ok) return result.error;
          if (input.andNext && nextMissing) { pickSource(nextMissing); return; }
          setSaved({ name: source.name, value: input.value, unit: input.unit, tonnes: (input.value * factorFor(source, input.unit)) / 1000, estimated: input.basis === "estimated" });
          setStep("done");
        }}
        nextMissingName={nextMissing?.name} /> : null}

      {step === "done" && facility && saved ? <section className={styles.done} aria-live="polite">
        <span className={styles.doneIcon}><CircleCheck size={32} aria-hidden="true" /></span>
        <h3>Saved</h3>
        <p>{saved.name} · {saved.value === 0 ? "nothing used" : `${formatQuantity(saved.value)} ${saved.unit}`} · {facility.name}, {month}</p>
        {saved.estimated ? <EstimatedBadge /> : null}
        <EmissionValue value={saved.tonnes} decimals={2} size="lg" basis={`${progress.done} of ${progress.total} sources submitted for ${month}`} />
        <div className={styles.doneActions}>
          {nextMissing ? <Button variant="primary" onClick={() => pickSource(nextMissing)}>Next: {nextMissing.name}<ArrowRight size={15} /></Button> : <Badge tone="success" icon={<Check size={12} />}>{scope && progress.missing.length ? `All Scope ${scope} data for ${month} is in` : `Everything for ${month} is in`}</Badge>}
          <Button variant="secondary" onClick={() => setStep("what")}>Add something else</Button>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>Done</Button>
        </div>
      </section> : null}
    </div>
  </FullViewModal>;
}

function rankActivity(a: { sources: Source[]; missing: number; na?: string }) {
  return a.na ? 3 : a.sources.length === 0 ? 2 : a.missing ? 0 : 1;
}

function assetOption(s: Source): AssetOption {
  const v = s.current;
  return {
    value: s.id, name: s.name, code: s.code,
    detail: v ? `${v.nothingUsed ? "Nothing used" : `${formatQuantity(v.value)} ${v.unit}`} this month` : s.lastMonth ? `Last month ${formatQuantity(s.lastMonth)} ${s.lastUnit ?? s.unit}` : "No data yet",
    status: v ? (v.basis === "estimated" ? "estimated" : "submitted") : "missing",
    ...(s.asset ? kindPicture(s.asset.kind) : activityPicture(s.activityTypeId)),
  };
}

interface SaveInput { value: number; unit: string; basis: "actual" | "estimated"; andNext: boolean; note: string; reason: string; nothingUsed: boolean; evidence?: string }

function AmountStep({ source, facility, month, onBack, onSaved, nextMissingName }: {
  source: Source; facility: Facility; month: string;
  /** Returns an error message when the save is refused (closed month, missing reason). */
  onBack: () => void; onSaved: (input: SaveInput) => string | void; nextMissingName?: string;
}) {
  const info = source.type;
  const existing = source.current;
  const editing = existing !== undefined;
  const replacingEstimate = existing?.basis === "estimated";
  const [unit, setUnit] = useState(existing?.unit ?? source.unit);
  const [mode, setMode] = useState<"actual" | "estimated">("actual");
  const [draft, setDraft] = useState(editing && !replacingEstimate ? String(existing.value) : "");
  const [nothing, setNothing] = useState(Boolean(existing?.nothingUsed));
  const [reason, setReason] = useState(replacingEstimate ? "Actual bill received" : "");
  const [note, setNote] = useState("");
  const [evidence, setEvidence] = useState<string>();
  const [error, setError] = useState<string | undefined>();

  // Electricity estimate: floor area × the facility type's average (PRODUCT.md §5).
  const estimate = info.estimable ? estimateElectricity(facility.type, facility.areaM2) : undefined;
  const intensity = energyIntensity.find(e => e.facilityType === facility.type);
  const estimating = mode === "estimated" && estimate !== undefined;

  const factor = factorFor(source, unit);
  const q = estimating ? estimate : nothing ? 0 : Number(draft.replace(/,/g, ""));
  const valid = estimating || nothing || (draft.trim() !== "" && Number.isFinite(q) && q >= 0);
  const comparable = source.lastMonth > 0 && (source.lastUnit ?? source.unit) === unit;
  const ratio = valid && q > 0 && comparable ? q / source.lastMonth : 1;
  const unusual = !estimating && (ratio > 2 || ratio < .4);
  const change = valid && q > 0 && comparable ? Math.round((ratio - 1) * 100) : null;

  // The suggested reason follows the choice: "Actual bill received" only fits when the bill replaces an estimate.
  function changeMode(next: "actual" | "estimated") {
    setMode(next);
    if (!replacingEstimate) return;
    if (next === "estimated" && reason === "Actual bill received") setReason("");
    if (next === "actual" && !reason.trim()) setReason("Actual bill received");
  }

  function submit(andNext: boolean) {
    if (!valid) { setError(`Enter how much ${unit ? `(in ${unit}) ` : ""}was used, or tick "Nothing used this month".`); return; }
    if (editing && !reason.trim()) { setError("Say why the value changed. The old value is kept in the history."); return; }
    const refused = onSaved({
      value: q, unit, basis: estimating ? "estimated" : "actual", andNext, reason: reason.trim(), nothingUsed: nothing && !estimating, evidence: estimating ? undefined : evidence,
      note: estimating ? `Estimated from floor area (${formatAmount(facility.areaM2, 0)} m² × ${intensity?.kWhPerM2Month.toFixed(1)} kWh/m², ${facility.type} average).${note.trim() ? ` ${note.trim()}` : ""}` : note.trim(),
    });
    if (refused) setError(refused);
  }

  return <section className={styles.stepBody} aria-label={`How much ${source.name}`}>
    <div className={styles.sourceHead}>
      <SourceImage kind={source.activityTypeId} size={96} />
      <div>
        <ScopeTag scope={source.scope} />
        <h3 className={styles.sourceName}>{source.name}</h3>
        <p className={styles.sourcePlain}>{info.category} · {info.plain}</p>
        {source.code ? <span className={styles.meter}>{source.asset?.type === "vehicle" ? "Plate" : source.asset?.type === "meter" ? "Meter" : "ID"} {source.code}</span> : null}
      </div>
    </div>

    {info.estimable ? <RadioCards value={mode} onValueChange={v => { changeMode(v as "actual" | "estimated"); setError(undefined); }} minColumnWidth={220} aria-label="Where the figure comes from"
      options={[
        { value: "actual", label: replacingEstimate ? "Replace the estimate with the bill" : "I have the bill or a meter reading", description: "Most accurate. Attach the bill as evidence." },
        { value: "estimated", label: "Estimate for now", description: estimate !== undefined ? `${formatAmount(estimate, 0)} kWh from floor area. Replace it when the bill arrives.` : undefined,
          disabled: estimate === undefined, disabledReason: "Needs the facility's floor area and type." },
      ]} /> : null}

    <div className={styles.amountGrid}>
      <div className={styles.amountCol}>
        {info.units.length > 1 && source.asset?.type === "vehicle" ? <div className={styles.unitChoice}>
          <span className={styles.fieldLabel}>Report this month in</span>
          <SegmentedControl label="Unit" value={unit} onValueChange={v => { setUnit(v); setError(undefined); }} options={info.units.map(u => ({ value: u.unit, label: u.label }))} />
          {unit === "km" ? <small>Uses the average for a {source.asset.fuel ?? ""} {source.asset.kind}: {factor} kgCO₂e per km. Litres are more accurate.</small> : null}
        </div> : null}

        <div className={styles.amountRow}>
          <div className={styles.amountField}>
            <Input label={estimating ? `Estimate for ${month}` : `How much in ${month}?`} inputMode="decimal" autoFocus placeholder="0"
              value={estimating ? formatAmount(estimate, 0) : nothing ? "0" : draft} disabled={nothing || estimating}
              onChange={e => { setDraft(e.target.value); setError(undefined); }} onKeyDown={e => { if (e.key === "Enter") submit(false); }} />
            <span className={styles.amountUnit}>{unit}</span>
          </div>
          <div className={styles.compare}>
            <span>Last month</span><b className="num">{source.lastMonth ? `${formatQuantity(source.lastMonth)} ${source.lastUnit ?? source.unit}` : "—"}</b>
            {change !== null ? <span className={styles.change} data-unusual={unusual || undefined}>{change >= 0 ? "+" : ""}{change}%</span> : null}
          </div>
        </div>

        {estimating
          ? <Alert tone="warning" title="Marked as Estimated">
              {formatAmount(facility.areaM2, 0)} m² × {intensity?.kWhPerM2Month.toFixed(1)} kWh per m² ({facility.type} average). Estimates count toward completeness but are less accurate for audit, and show as Estimated in totals and reports.
            </Alert>
          : <Checkbox label="Nothing used this month" description="Records 0, so it isn't counted as missing" checked={nothing} onCheckedChange={v => { setNothing(v === true); setError(undefined); }} />}
        {unusual && valid && change !== null ? <p className={styles.warn}>That&rsquo;s {formatAmount(ratio, 1)}× last month. Check the unit is {unit}. You can still save.</p> : null}
        <div className={styles.calc}>
          <div><span className={styles.calcLabel}>Emissions</span><EmissionValue value={valid ? (q * factor) / 1000 : null} decimals={2} size="md" /></div>
          <p className="num">{valid ? formatQuantity(q) : "—"} {unit} × {factor} kgCO₂e per {unit} ÷ 1,000 · {source.factorSet ?? "demo factor set"}</p>
        </div>
        {editing ? <Textarea label="Why did it change?" placeholder="Corrected after the invoice arrived" value={reason} onChange={e => { setReason(e.target.value); setError(undefined); }}
          description={`Was ${existing.nothingUsed ? "nothing used" : `${formatQuantity(existing.value)} ${existing.unit}`}${replacingEstimate ? " (estimated)" : ""}. The old value stays in the history.`} /> : null}
        <Textarea label="Note (optional)" placeholder="Invoice number, reading date…" value={note} onChange={e => setNote(e.target.value)} />
      </div>
      <div className={styles.amountCol}>
        {estimating
          ? <p className={styles.muted}>No evidence needed for an estimate. Attach the bill when you replace it.</p>
          : <FileDropzone label="Evidence (recommended)" description={info.evidence} accept=".pdf,.png,.jpg,.jpeg,.heic,.xlsx,.csv" maxFiles={3} onFilesChange={files => setEvidence(files.map(f => f.name).join(", ") || undefined)} />}
      </div>
    </div>

    {error ? <p className={styles.error} role="alert">{error}</p> : null}
    <div className={styles.actions}>
      <Button variant="ghost" onClick={onBack}><ArrowLeft size={15} />Back</Button>
      <span className={styles.spacer} />
      {nextMissingName
        ? <><Button variant="secondary" onClick={() => submit(false)}>Save</Button><Button variant="primary" onClick={() => submit(true)}>Save and next</Button></>
        : <Button variant="primary" onClick={() => submit(false)}>Save</Button>}
    </div>
  </section>;
}
