"use client";

/*
 * ScopeView: everything for one scope at one facility (specs/add-data-flow.md v2).
 *   Header      scope name in plain words, Import and Add
 *   This month  per activity "N of M", then two columns: Needs data · Done (TaskColumns). Missing shows last month
 *               as a guide, never 0. One click to add or edit.
 *   Added       every record already saved (src/lib/records.ts), newest month first, filterable by asset.
 *               "History" opens the record with all its versions; rows in the open month can be edited
 *               (a new version with a reason), closed months are read-only.
 */
import { useState } from "react";
import { FileText, History, Plus, Upload } from "lucide-react";
import { Button, DataTable, EmptyState, EstimatedBadge, ScopeTag, Select, StatusBadge, TaskColumns, formatAmount, formatQuantity, type DataColumn, type TaskItem } from "@/components/ui";
import { activityOrder, activityTypes, periodLabel } from "@/mock";
import { usePeriods } from "@/lib/periods";
import { currentVersion, useRecords } from "@/lib/records";
import { periodFor, recordsOf, tasksOf, tonnesOf, useSources, type Source } from "@/lib/sources";
import type { ActivityRecord, Facility, Scope } from "@/types/domain";
import { SCOPE_TITLE, activityPicture } from "./activity-picture";
import { RecordDrawer } from "./record-drawer";
import { SourceImage } from "./source-card";
import styles from "./add-data.module.css";

interface RecordRow extends Record<string, unknown> {
  id: string; record: ActivityRecord; source: Source; period: string; periodId: string; value: number; unit: string; tonnes: number;
  enteredBy: string; enteredOn: string; evidence?: string; editable: boolean; closed: boolean; revised: boolean; estimated: boolean; nothingUsed: boolean;
}

const ALL = "all";

function toTask(s: Source): TaskItem {
  const v = s.current;
  return {
    id: s.id, name: s.name, code: s.code, ...activityPicture(s.activityTypeId),
    detail: v
      ? (v.nothingUsed || v.value === 0 ? "Nothing used" : `${formatQuantity(v.value)} ${v.unit} · ${formatAmount(tonnesOf(s), 2)} tCO₂e`)
      : s.lastMonth ? `${s.type.label} · last month ${formatQuantity(s.lastMonth)} ${s.lastUnit ?? s.unit}` : `${s.type.label} · no data last month`,
    badges: v ? <>{v.basis === "estimated" ? <EstimatedBadge /> : null}{s.record && s.record.versions.length > 1 ? <StatusBadge status="revised" /> : null}</> : undefined,
  };
}

export function ScopeView({ facility, scope, month, canAdd, canAddAsset = false, onAdd, onImport, switcher }: {
  facility: Facility; scope: Scope; month: string; canAdd: boolean;
  /** Org Admin: can set up the first asset when nothing is set up yet. */
  canAddAsset?: boolean;
  /** The Scope 1 / 2 / 3 switch, shown as the card's first row (it replaces the scope tag). */
  switcher?: React.ReactNode;
  /** Open the add flow, optionally at a source (to add or edit it). */
  onAdd: (sourceId?: string) => void;
  onImport: () => void;
}) {
  const periods = usePeriods();
  const period = periodFor(month);
  const sources = useSources(facility.id, period.id);
  const records = useRecords();
  // Archived assets ask for nothing, but their records stay listed in the history.
  const withArchived = useSources(facility.id, period.id, { includeArchived: true });
  const { needsData, done, notApplicable } = tasksOf(sources, scope);
  const counted = [...needsData, ...done];
  const [filter, setFilter] = useState({ scope, value: ALL });
  const assetFilter = filter.scope === scope ? filter.value : ALL;
  const setAssetFilter = (value: string) => setFilter({ scope, value });
  const [openRecord, setOpenRecord] = useState<string | null>(null);

  // Per activity: how many of its assets are in this month.
  const activities = activityOrder
    .filter(id => activityTypes[id].scope === scope)
    .map(id => ({ type: activityTypes[id], total: counted.filter(s => s.activityTypeId === id).length, done: done.filter(s => s.activityTypeId === id).length }))
    .filter(a => a.total > 0);

  // Every record for this facility and scope, newest month first. Sources from this month's list give the
  // picture, name and factor; a record's own unit is kept (a vehicle can report litres one month, km the next).
  const allRows: RecordRow[] = recordsOf(records, facility.id, scope).flatMap(r => {
    const s = withArchived.find(x => x.asset?.id === r.assetId && x.activityTypeId === r.activityTypeId);
    if (!s) return [];
    const v = currentVersion(r);
    const closed = periods.find(p => p.id === r.period)?.closed ?? false;
    return [{
      id: r.id, record: r, source: s, period: periodLabel(r.period), periodId: r.period, value: v.value, unit: v.unit, tonnes: tonnesOf(s, v),
      enteredBy: r.versions[0].by, enteredOn: v.on, evidence: v.evidence, editable: !closed && r.period === period.id && !s.archived,
      closed, revised: r.versions.length > 1, estimated: v.basis === "estimated", nothingUsed: Boolean(v.nothingUsed),
    }];
  });
  const assetOptions = [{ value: ALL, label: "All assets" }, ...counted.map(s => ({ value: s.id, label: [s.name, s.code].filter(Boolean).join(" · ") }))];
  // Records go back years: show the last 3 months by default, counted back from the month being viewed.
  const [span, setSpan] = useState("3");
  const at = periods.findIndex(p => p.id === period.id);
  const inSpan = new Set(span === "all" ? periods.map(p => p.id) : periods.slice(at, at + Number(span)).map(p => p.id));
  const rows = allRows.filter(r => inSpan.has(r.periodId) && (assetFilter === ALL || r.source.id === assetFilter));
  const opened = allRows.find(r => r.id === openRecord);

  const columns: DataColumn<RecordRow>[] = [
    { key: "source", label: "Asset", render: (_, r) => <span className={styles.cellSource}><SourceImage kind={r.source.activityTypeId} size={36} /><span><b>{r.source.name}</b><small>{[r.source.code, r.source.archived ? "Archived" : undefined].filter(Boolean).join(" · ")}</small></span></span> },
    { key: "periodId", label: "Month", sortable: true, render: (_, r) => r.period },
    { key: "value", label: "Amount", sortable: true, numeric: true, render: (_, r) => <span className="num">{r.nothingUsed || r.value === 0 ? "Nothing used" : `${formatQuantity(r.value)} ${r.unit}`}</span> },
    { key: "tonnes", label: "tCO₂e", sortable: true, numeric: true, render: v => <span className="num">{formatAmount(v as number, 2)}</span> },
    { key: "enteredBy", label: "Entered by", render: (_, r) => <span className={styles.cellStack}>{r.enteredBy}<small>{r.enteredOn}</small></span> },
    { key: "evidence", label: "Evidence", render: v => v ? <span className={styles.evidence}><FileText size={13} aria-hidden="true" />{String(v)}</span> : <span className={styles.noEvidence}>None</span> },
    { key: "closed", label: "Status", render: (_, r) => <span className={styles.cellStatus}>
      <span className={styles.cellBadges}>
        <StatusBadge status={r.closed ? "closed" : "submitted"} />
        {r.estimated ? <EstimatedBadge /> : null}
        {r.revised ? <StatusBadge status="revised" /> : null}
      </span>
      <span className={styles.cellActions}>
        <Button variant="ghost" size="sm" onClick={() => setOpenRecord(r.id)} aria-label={`History of ${r.source.name}, ${r.period}`}><History size={14} />History</Button>
        {r.editable && canAdd ? <Button variant="ghost" size="sm" onClick={() => onAdd(r.source.id)} aria-label={`Edit ${r.source.name}, ${r.period}`}>Edit</Button> : null}
      </span>
    </span> },
  ];

  return <section className={styles.scopeView} aria-label={`Scope ${scope}`}>
    {switcher ? <div className={styles.scopeSwitch}>{switcher}</div> : null}
    <header className={styles.scopeViewHead}>
      <div>
        {switcher ? null : <ScopeTag scope={scope} />}
        <h2>{SCOPE_TITLE[scope]}</h2>
        <p>{scope === 1 ? "Fuel burned on site or in your own vehicles, and refrigerant added to cooling equipment." : scope === 2 ? "Electricity, cooling, heat or steam bought from a supplier." : "Emissions from outside your walls that your activity causes: the water you use, what you buy, the waste you send away and work flights."}</p>
      </div>
      {canAdd && counted.length ? <div className={styles.headActions}>
        <Button variant="secondary" onClick={onImport}><Upload size={15} />Import</Button>
        <Button variant="primary" onClick={() => onAdd()}><Plus size={15} />Add Scope {scope} data</Button>
      </div> : null}
    </header>

    {counted.length === 0
      ? <EmptyState title={notApplicable.length ? `Nothing to report for Scope ${scope} here` : `Nothing set up for Scope ${scope} at ${facility.name} yet`}
          description={notApplicable.length
            ? `Every Scope ${scope} category is marked not applicable: ${notApplicable.map(s => `${s.name.toLowerCase()} (${s.notApplicable})`).join("; ")}.`
            : canAddAsset
              ? `Add the first ${scope === 1 ? "vehicle or piece of equipment, such as a generator" : scope === 2 ? "meter, such as the Kahramaa electricity meter" : "water meter, supplier or waste contract"}. It then asks for data every month.`
              : `Nothing here asks for data yet. Ask your Org Admin to add ${scope === 1 ? "the vehicles or equipment" : scope === 2 ? "the meters" : "the water meter, suppliers and waste contracts"} this facility uses.`}
          action={canAddAsset && !notApplicable.length ? <Button variant="primary" onClick={() => onAdd()}><Plus size={15} />Set up Scope {scope}</Button> : undefined} />
      : <>
    <div className={styles.monthHead}>
        <h3>{month}</h3>
        {activities.length ? <ul className={styles.activitySummary} aria-label="Per activity">
          {activities.map(a => <li key={a.type.id} data-complete={a.done === a.total || undefined}><SourceImage kind={a.type.id} size={20} />{a.type.label}<b className="num">{a.done} of {a.total}</b></li>)}
        </ul> : null}
      </div>
      <TaskColumns needsData={needsData.map(toTask)} done={done.map(toTask)}
        onAdd={canAdd ? id => onAdd(id) : undefined} onEdit={canAdd ? id => onAdd(id) : undefined}
        allDoneMessage={`All Scope ${scope} data for ${month} is in.`} emptyDoneMessage={`Nothing added for ${month} yet.`} />
      {notApplicable.length ? <p className={styles.credit}>Not applicable here: {notApplicable.map(s => `${s.name} (${s.notApplicable})`).join("; ")}.</p> : null}
      </>}

    {/* Nothing has ever been recorded here: no table, the empty state above says what to do. */}
    {allRows.length ? <>
    <div className={styles.addedHead}>
      <div><h3>Data already added</h3><span>{rows.length} of {allRows.length} {allRows.length === 1 ? "record" : "records"} · every version kept</span></div>
      <div className={styles.filters}>
        <div className={styles.filterSm}><Select label="Months" value={span} onValueChange={setSpan} options={[{ value: "3", label: "Last 3 months" }, { value: "12", label: "Last 12 months" }, { value: "all", label: "All months" }]} /></div>
        {counted.length > 1 ? <div className={styles.filter}><Select label="Asset" value={assetFilter} onValueChange={setAssetFilter} options={assetOptions} /></div> : null}
      </div>
    </div>
    <DataTable<RecordRow> rows={rows} columns={columns} rowKey="id" caption={`Scope ${scope} records for ${facility.name}`} itemName={{ one: "record", other: "records" }} emptyMessage={`No Scope ${scope} data yet. Use Add or Import to start.`} />
    </> : null}

    {opened ? <RecordDrawer record={opened.record} source={opened.source} open onOpenChange={o => { if (!o) setOpenRecord(null); }}
      canEdit={opened.editable && canAdd} onEdit={() => { setOpenRecord(null); onAdd(opened.source.id); }} /> : null}
  </section>;
}
