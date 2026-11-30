"use client";

/*
 * Reports tab (IA.md §3): Org Admin and CXO.
 *   Months          the last 6 months: open or closed, with a readiness check (sources in, estimates, missing).
 *                   Org Admin closes a month (warned about gaps) and reopens one with a reason; every change is kept.
 *   Saved reports   dated snapshots for the organisation or one facility; figures frozen when saved (lib/reports.ts).
 *                   Org Admin saves; everyone here downloads. A report on an open month is a draft.
 * CXOs see everything here, without closing, reopening or saving (PRODUCT.md §4).
 * Engineers (pass `facility`) see only that facility: its months' readiness and its saved reports, read-only.
 * They never see organisation reports (PRODUCT.md §4). **Needs PO**
 */
import { useState } from "react";
import { Download, FileChartColumn, FilePlus2, Lock, LockOpen } from "lucide-react";
import { Button, Dialog, DialogContent, Panel, Select, StatusBadge, Textarea, formatAmount } from "@/components/ui";
import { frameworks, periodLabel } from "@/mock";
import { ReportBuilder } from "./report-builder";
import { ALL_ORGS, useOrgScope, useOrganisations, useScopedFacilities } from "@/lib/organisations";
import { useEmissions } from "@/lib/analytics";
import { closePeriod, reopenPeriod, usePeriodEvents, usePeriods } from "@/lib/periods";
import { saveReport, useReports } from "@/lib/reports";
import { can } from "@/lib/roles";
import type { Facility, Period, ReportSnapshot, User } from "@/types/domain";
import styles from "./reports.module.css";

/** Every facility in use, live. */
const useAll = () => useScopedFacilities().map(f => f.id);

export function ReportsTab({ user, facility }: { user: User; facility?: Facility }) {
  const periods = usePeriods();
  const events = usePeriodEvents();
  const all = useReports();
  const orgScope = useOrgScope();
  const reports = facility ? all.filter(r => r.facilityId === facility.id) : orgScope === ALL_ORGS ? all : all.filter(r => (r.orgId ?? "o1") === orgScope);
  const allIds = useAll();
  const ids = facility ? [facility.id] : allIds;
  const canManage = !facility && can(user, "facility.manage");
  const [closing, setClosing] = useState<Period | null>(null);
  const [reopening, setReopening] = useState<Period | null>(null);
  const [saving, setSaving] = useState(false);
  // Generate a report in a standard's structure: Org Admin and CXO (not the Engineer's facility view).
  const canGenerate = facility ? user.role === "engineer" : user.role === "org-admin" || user.role === "cxo";
  const [generating, setGenerating] = useState<{ key: number; start?: string } | null>(null);
  const [notice, setNotice] = useState<string>();

  return <div className={styles.page}>
    <header className={styles.head}>
      <div>
        <h2>Reports</h2>
        <p>{facility ? `${facility.name}'s months and saved reports. Generate a report in a standard for this facility; your Org Admin closes months and saves reports.`
          : canManage ? "Close each month when its data is in, then save the report you share." : "Saved reports to view and download. Months are closed by the Org Admin."}</p>
      </div>
      <span className={styles.headActions}>
        {canManage ? <Button variant="secondary" onClick={() => setSaving(true)}><FilePlus2 size={15} />Save a month</Button> : null}
        {canGenerate ? <Button variant="primary" onClick={() => setGenerating({ key: Date.now() })}><FileChartColumn size={15} />Generate report</Button> : null}
      </span>
    </header>
    {notice ? <p className={styles.notice} role="status">{notice}</p> : null}

    {canGenerate ? <Panel title="Generate a report in a standard">
      <ul className={styles.standards}>
        {frameworks.map(f => <li key={f.id}>
          <button type="button" onClick={() => setGenerating({ key: Date.now(), start: f.id })} aria-label={`Generate a ${f.name} report`}>
            <b>{f.name}</b><small>{f.focus}</small>
          </button>
        </li>)}
      </ul>
      <p className={styles.standardsNote}>Filled from your data where SA Nest has it, with the rest marked for you to add. Not assured or endorsed by the standards&rsquo; bodies.</p>
    </Panel> : null}

    <Panel title="Months">
      <ul className={styles.months}>
        {periods.slice(0, 6).map(p => <MonthRow key={p.id} period={p} ids={ids} canManage={canManage} onClose={() => setClosing(p)} onReopen={() => setReopening(p)} />)}
      </ul>
      {facility ? null : <details className={styles.ledger}>
        <summary>Closing history ({events.length})</summary>
        <ul>{events.map((ev, i) => <li key={i}><b>{periodLabel(ev.periodId)}</b> {ev.action} by {ev.by}, {ev.on}{ev.reason ? ` · ${ev.reason}` : ""}</li>)}</ul>
      </details>}
    </Panel>

    <Panel title={`Saved reports · ${reports.length}`}>
      {reports.length ? <ul className={styles.reports}>
        {reports.map(r => <li key={r.id}>
          <span className={styles.reportMain}><b>{r.name}</b><small>{r.framework ? <span className={styles.frameworkTag}>{r.framework}</span> : null}{r.scopeLabel} · saved {r.saved} by {r.savedBy}</small></span>
          <span className={`${styles.reportFigure} num`}>{formatAmount(r.tonnes, 1)} t<small>S1 {formatAmount(r.scope1, 1)} · S2 {formatAmount(r.scope2, 1)}{r.scope3 !== undefined ? ` · S3 ${formatAmount(r.scope3, 1)}` : ""}</small></span>
          <span className={styles.reportBadges}>
            <StatusBadge status={r.status === "Closed period" ? "closed" : "open"} label={r.status === "Closed period" ? (r.framework ? "Final" : "Closed month") : "Draft"} />
            {r.coverage < 100 ? <StatusBadge status="missing" label={`${r.coverage}% in`} /> : null}
            {r.estimated ? <StatusBadge status="estimated" label={`${r.estimated} estimated`} /> : null}
          </span>
          <Button variant="secondary" size="sm" onClick={() => download(r)} aria-label={`Download ${r.name}`}><Download size={14} />CSV</Button>
        </li>)}
      </ul> : <p className={styles.empty}>No reports saved for {facility?.name ?? "the organisation"} yet. Your Org Admin saves them after closing a month.</p>}
    </Panel>

    {closing ? <CloseDialog period={closing} user={user} onDone={msg => { setClosing(null); if (msg) setNotice(msg); }} /> : null}
    {reopening ? <ReopenDialog period={reopening} user={user} onDone={msg => { setReopening(null); if (msg) setNotice(msg); }} /> : null}
    {generating ? <ReportBuilder key={generating.key} user={user} open start={generating.start} facilityId={facility?.id} onOpenChange={o => { if (!o) setGenerating(null); }} onDone={msg => { setGenerating(null); setNotice(msg); }} /> : null}
    {saving ? <SaveDialog user={user} onDone={msg => { setSaving(false); if (msg) setNotice(msg); }} /> : null}
  </div>;
}

/** One month with its readiness: sources in, estimates, what's still missing. */
function MonthRow({ period, ids, canManage, onClose, onReopen }: { period: Period; ids: string[]; canManage: boolean; onClose: () => void; onReopen: () => void }) {
  const e = useEmissions(ids, period.label);
  const missing = e.total - e.done;
  return <li>
    <span className={styles.monthName}><b>{period.label}</b><small>{formatAmount(e.tonnes, 1)} tCO₂e</small></span>
    <span className={styles.monthReady}>
      {missing ? <StatusBadge status="missing" label={`${missing} missing`} /> : <StatusBadge status="submitted" label={`All ${e.total} in`} />}
      {e.estimated ? <StatusBadge status="estimated" label={`${e.estimated} estimated`} /> : null}
    </span>
    <StatusBadge status={period.closed ? "closed" : "open"} />
    {canManage ? (period.closed
      ? <Button variant="ghost" size="sm" onClick={onReopen}><LockOpen size={14} />Reopen</Button>
      : <Button variant="secondary" size="sm" onClick={onClose}><Lock size={14} />Close month</Button>) : <span />}
  </li>;
}

function CloseDialog({ period, user, onDone }: { period: Period; user: User; onDone: (msg?: string) => void }) {
  const e = useEmissions(useAll(), period.label);
  const missing = e.byFacility.flatMap(f => f.missing.map(s => `${f.facility.name}: ${s.name}`));
  const [note, setNote] = useState("");
  const [error, setError] = useState<string>();
  function confirm() {
    if (missing.length && !note.trim()) { setError("Say why it's closing with data missing. It's kept with the month."); return; }
    const r = closePeriod(user, period.id, note);
    if (!r.ok) { setError(r.error); return; }
    onDone(`${period.label} closed. Its data is now read-only; reopen it here if something needs correcting.`);
  }
  return <Dialog open onOpenChange={o => { if (!o) onDone(); }}>
    <DialogContent title={`Close ${period.label}?`} description="Closing makes the month's data read-only for everyone, so reports on it stay stable.">
      <div className={styles.dialogBody}>
        <ul className={styles.checklist}>
          <li data-ok={missing.length === 0 || undefined}>{missing.length ? `${missing.length} ${missing.length === 1 ? "source is" : "sources are"} still missing` : `All ${e.total} sources are in`}</li>
          <li data-ok={e.estimated === 0 || undefined}>{e.estimated ? `${e.estimated} estimated ${e.estimated === 1 ? "value" : "values"} (replace with bills first if you can)` : "No estimates"}</li>
          <li data-ok>{formatAmount(e.tonnes, 1)} tCO₂e · Scope 1 {formatAmount(e.scope1, 1)} · Scope 2 {formatAmount(e.scope2, 1)} · Scope 3 {formatAmount(e.scope3, 1)}</li>
        </ul>
        {missing.length ? <>
          <p className={styles.warn}>Missing stays missing after closing: it is never counted as zero. {missing.slice(0, 4).join("; ")}{missing.length > 4 ? "…" : ""}</p>
          <Textarea label="Why close it now?" placeholder="Reporting deadline; the cooling invoice will be added after reopening" value={note} onChange={ev => { setNote(ev.target.value); setError(undefined); }} />
        </> : null}
        {error ? <p className={styles.error} role="alert">{error}</p> : null}
        <div className={styles.actions}>
          <Button variant="ghost" onClick={() => onDone()}>Cancel</Button>
          <Button variant="primary" onClick={confirm}><Lock size={14} />{missing.length ? "Close anyway" : "Close month"}</Button>
        </div>
      </div>
    </DialogContent>
  </Dialog>;
}

function ReopenDialog({ period, user, onDone }: { period: Period; user: User; onDone: (msg?: string) => void }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();
  function confirm() {
    const r = reopenPeriod(user, period.id, reason);
    if (!r.ok) { setError(r.error); return; }
    onDone(`${period.label} reopened. Engineers can correct it now; close it again when done.`);
  }
  return <Dialog open onOpenChange={o => { if (!o) onDone(); }}>
    <DialogContent title={`Reopen ${period.label}?`} description="Engineers can change its data again. Reports already saved keep their figures.">
      <div className={styles.dialogBody}>
        <Textarea label="Why does it need reopening?" placeholder="Kahramaa sent a corrected bill for Doha Hotel" value={reason} onChange={ev => { setReason(ev.target.value); setError(undefined); }} />
        {error ? <p className={styles.error} role="alert">{error}</p> : null}
        <div className={styles.actions}>
          <Button variant="ghost" onClick={() => onDone()}>Cancel</Button>
          <Button variant="primary" onClick={confirm}><LockOpen size={14} />Reopen</Button>
        </div>
      </div>
    </DialogContent>
  </Dialog>;
}

function SaveDialog({ user, onDone }: { user: User; onDone: (msg?: string) => void }) {
  const periods = usePeriods();
  const facilities = useScopedFacilities();
  const orgScope = useOrgScope();
  const orgName = useOrganisations().find(o => o.id === orgScope)?.name ?? "All organisations";
  const ALL = facilities.map(f => f.id);
  const [scopeId, setScopeId] = useState("all");
  const [periodId, setPeriodId] = useState(periods.find(p => p.closed)?.id ?? periods[0].id);
  const period = periods.find(p => p.id === periodId) ?? periods[0];
  const facility = facilities.find(f => f.id === scopeId);
  const e = useEmissions(scopeId === "all" ? ALL : [scopeId], period.label);
  function confirm() {
    const r = saveReport(user, e, { orgId: facility?.orgId ?? orgScope, facilityId: facility?.id, label: facility?.name ?? orgName }, period.closed);
    onDone(r.ok ? `"${r.report.name}" saved${period.closed ? "" : " as a draft: the month is still open"}.` : r.error);
  }
  return <Dialog open onOpenChange={o => { if (!o) onDone(); }}>
    <DialogContent title="Save a report" description="A dated copy of the inventory. Its figures don't change if the data is corrected later.">
      <div className={styles.dialogBody}>
        <Select label="For" value={scopeId} onValueChange={setScopeId} options={[{ value: "all", label: orgScope === ALL_ORGS ? "All organisations (consolidated)" : `The whole of ${orgName}` }, ...facilities.map(f => ({ value: f.id, label: f.name }))]} />
        <Select label="Month" value={periodId} onValueChange={setPeriodId} options={periods.slice(0, 12).map(p => ({ value: p.id, label: `${p.label}${p.closed ? "" : " (open)"}` }))} />
        <ul className={styles.checklist}>
          <li data-ok>{formatAmount(e.tonnes, 1)} tCO₂e · Scope 1 {formatAmount(e.scope1, 1)} · Scope 2 {formatAmount(e.scope2, 1)} · Scope 3 {formatAmount(e.scope3, 1)}</li>
          <li data-ok={e.coverage === 100 || undefined}>{e.done} of {e.total} sources in</li>
          <li data-ok={period.closed || undefined}>{period.closed ? "Month closed: the report is final" : "Month still open: saved as a draft"}</li>
        </ul>
        <div className={styles.actions}>
          <Button variant="ghost" onClick={() => onDone()}>Cancel</Button>
          <Button variant="primary" onClick={confirm}><FilePlus2 size={14} />Save report</Button>
        </div>
      </div>
    </DialogContent>
  </Dialog>;
}

/** The prototype downloads the snapshot as CSV; a real PDF comes with the backend. */
function download(r: ReportSnapshot) {
  const lines = [["report", "scope", "month", "tco2e", "scope_1", "scope_2", "scope_3", "coverage_percent", "estimated_values", "status", "saved", "saved_by"],
    [r.name, r.scopeLabel, r.periodLabel, r.tonnes, r.scope1, r.scope2, r.scope3 ?? "", r.coverage, r.estimated, r.status, r.saved, r.savedBy]];
  const csv = lines.map(l => l.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url; a.download = `${r.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`;
  a.click(); URL.revokeObjectURL(url);
}
