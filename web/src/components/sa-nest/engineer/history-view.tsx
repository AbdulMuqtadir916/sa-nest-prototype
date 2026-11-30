"use client";

/*
 * History (Engineer tab, IA.md §3): everything recorded at this facility, month by month, every scope.
 * Filters: months, scope, asset, "Only what I entered". Every row opens the record with all its versions;
 * the open month can be edited (a new version with a reason, the old one kept). Closed months are read-only.
 */
import { useState } from "react";
import { FileText, History } from "lucide-react";
import { Button, DataTable, EstimatedBadge, Select, StatusBadge, Switch, formatAmount, formatQuantity, type DataColumn } from "@/components/ui";
import { activityTypes, periodLabel } from "@/mock";
import { usePeriods } from "@/lib/periods";
import { currentVersion, useRecords } from "@/lib/records";
import { periodFor, tonnesOf, useSources, type Source } from "@/lib/sources";
import type { ActivityRecord, Facility, Scope, User } from "@/types/domain";
import { AddDataFlow, type AddDataStart } from "../add-data/add-data-flow";
import { RecordDrawer } from "../add-data/record-drawer";
import { SourceImage } from "../add-data/source-card";
import styles from "../add-data/add-data.module.css";

interface Row extends Record<string, unknown> {
  id: string; record: ActivityRecord; source: Source; periodId: string; period: string; scope: Scope; value: number; unit: string; tonnes: number;
  enteredBy: string; on: string; evidence?: string; closed: boolean; revised: boolean; estimated: boolean; nothingUsed: boolean; mine: boolean;
}

export function HistoryView({ facility, user, month, canAdd }: { facility: Facility; user: User; month: string; canAdd: boolean }) {
  const periods = usePeriods();
  const period = periodFor(month);
  const sources = useSources(facility.id, period.id, { includeArchived: true });
  const records = useRecords();
  const [span, setSpan] = useState("12");
  const [scope, setScope] = useState("all");
  const [asset, setAsset] = useState("all");
  const [onlyMine, setOnlyMine] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState<{ start: AddDataStart; scope: Scope; key: number } | null>(null);

  const at = periods.findIndex(p => p.id === period.id);
  const inSpan = new Set(span === "all" ? periods.map(p => p.id) : periods.slice(at, at + Number(span)).map(p => p.id));
  const all: Row[] = records.filter(r => r.facilityId === facility.id).flatMap(r => {
    const s = sources.find(x => x.asset?.id === r.assetId && x.activityTypeId === r.activityTypeId);
    if (!s) return [];
    const v = currentVersion(r);
    return [{
      id: r.id, record: r, source: s, periodId: r.period, period: periodLabel(r.period), scope: activityTypes[r.activityTypeId].scope,
      value: v.value, unit: v.unit, tonnes: tonnesOf(s, v), enteredBy: r.versions[0].by, on: v.on, evidence: v.evidence,
      closed: periods.find(p => p.id === r.period)?.closed ?? true, revised: r.versions.length > 1, estimated: v.basis === "estimated",
      nothingUsed: Boolean(v.nothingUsed), mine: r.versions.some(x => x.by === user.name),
    }];
  }).sort((a, b) => b.periodId.localeCompare(a.periodId));
  const rows = all.filter(r => inSpan.has(r.periodId) && (scope === "all" || String(r.scope) === scope) && (asset === "all" || r.source.id === asset) && (!onlyMine || r.mine));
  const opened = all.find(r => r.id === open);
  const assetOptions = [{ value: "all", label: "All assets" }, ...sources.filter(s => !s.notApplicable).map(s => ({ value: s.id, label: [s.name, s.code, s.archived ? "archived" : undefined].filter(Boolean).join(" · ") }))];
  const totals = { tonnes: rows.reduce((t, r) => t + r.tonnes, 0), months: new Set(rows.map(r => r.periodId)).size };

  const columns: DataColumn<Row>[] = [
    { key: "periodId", label: "Month", sortable: true, render: (_, r) => r.period },
    { key: "source", label: "Asset", render: (_, r) => <span className={styles.cellSource}><SourceImage kind={r.source.activityTypeId} size={32} /><span><b>{r.source.name}</b><small>{[r.source.code, `Scope ${r.scope}`, r.source.archived ? "Archived" : undefined].filter(Boolean).join(" · ")}</small></span></span> },
    { key: "value", label: "Amount", sortable: true, numeric: true, render: (_, r) => <span className="num">{r.nothingUsed || r.value === 0 ? "Nothing used" : `${formatQuantity(r.value)} ${r.unit}`}</span> },
    { key: "tonnes", label: "tCO₂e", sortable: true, numeric: true, render: v => <span className="num">{formatAmount(v as number, 2)}</span> },
    { key: "enteredBy", label: "Entered by", render: (_, r) => <span className={styles.cellStack}>{r.enteredBy}<small>{r.on}</small></span> },
    { key: "evidence", label: "Evidence", render: v => v ? <span className={styles.evidence}><FileText size={13} aria-hidden="true" />{String(v)}</span> : <span className={styles.noEvidence}>None</span> },
    { key: "closed", label: "Status", render: (_, r) => <span className={styles.cellStatus}>
      <span className={styles.cellBadges}><StatusBadge status={r.closed ? "closed" : "submitted"} />{r.estimated ? <EstimatedBadge /> : null}{r.revised ? <StatusBadge status="revised" /> : null}</span>
      <span className={styles.cellActions}><Button variant="ghost" size="sm" onClick={() => setOpen(r.id)} aria-label={`History of ${r.source.name}, ${r.period}`}><History size={14} />History</Button></span>
    </span> },
  ];

  return <section className={styles.scopeView} aria-label="History">
    <header className={styles.scopeViewHead}>
      <div>
        <h2>Everything recorded at {facility.name}</h2>
        <p>Every value, month by month, with who entered it and every change. Closed months are read-only; the open month can be edited with a reason.</p>
      </div>
    </header>
    <div className={styles.addedHead}>
      <div><h3>{rows.length} {rows.length === 1 ? "record" : "records"}</h3><span>{totals.months} {totals.months === 1 ? "month" : "months"} · {formatAmount(totals.tonnes, 1)} tCO₂e</span></div>
      <div className={styles.filters}>
        <div className={styles.filterSm}><Select label="Months" value={span} onValueChange={setSpan} options={[{ value: "3", label: "Last 3 months" }, { value: "12", label: "Last 12 months" }, { value: "all", label: "All months" }]} /></div>
        <div className={styles.filterSm}><Select label="Scope" value={scope} onValueChange={setScope} options={[{ value: "all", label: "All scopes" }, { value: "1", label: "Scope 1" }, { value: "2", label: "Scope 2" }, { value: "3", label: "Scope 3" }]} /></div>
        <div className={styles.filter}><Select label="Asset" value={asset} onValueChange={setAsset} options={assetOptions} /></div>
        <Switch label="Only what I entered" checked={onlyMine} onCheckedChange={setOnlyMine} />
      </div>
    </div>
    <DataTable<Row> rows={rows} columns={columns} rowKey="id" caption={`Records at ${facility.name}`} itemName={{ one: "record", other: "records" }} emptyMessage="Nothing matches these filters." />

    {opened ? <RecordDrawer record={opened.record} source={opened.source} open onOpenChange={o => { if (!o) setOpen(null); }}
      canEdit={canAdd && !opened.closed && !opened.source.archived && opened.periodId === period.id}
      onEdit={() => { setOpen(null); setAdding({ start: { facilityId: facility.id, sourceId: opened.source.id }, scope: opened.scope, key: Date.now() }); }} /> : null}
    {adding ? <AddDataFlow key={adding.key} open onOpenChange={o => { if (!o) setAdding(null); }} facilities={[facility]} month={period.label} start={adding.start} scope={adding.scope} user={user} /> : null}
  </section>;
}
