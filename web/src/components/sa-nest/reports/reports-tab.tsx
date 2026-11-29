"use client";

/*
 * Reports tab (IA.md §3): Org Admin and CXO.
 *   Months          the last 6 months: open or closed, with a readiness check (sources in, estimates, missing).
 *                   Org Admin closes a month (warned about gaps) and reopens one with a reason; every change is kept.
 *   Saved reports   dated snapshots for the organisation or one facility; figures frozen when saved (lib/reports.ts).
 *                   Org Admin saves; everyone here downloads. A report on an open month is a draft.
 * CXOs see everything here, without closing, reopening or saving (PRODUCT.md §4).
 */
import { useState } from "react";
import { Download, FilePlus2, Lock, LockOpen } from "lucide-react";
import { Button, Dialog, DialogContent, Panel, Select, StatusBadge, Textarea, formatAmount } from "@/components/ui";
import { periodLabel } from "@/mock";
import { activeFacilities, useFacilities } from "@/lib/people";
import { useEmissions } from "@/lib/analytics";
import { closePeriod, reopenPeriod, usePeriodEvents, usePeriods } from "@/lib/periods";
import { saveReport, useReports } from "@/lib/reports";
import { can } from "@/lib/roles";
import type { Period, ReportSnapshot, User } from "@/types/domain";
import styles from "./reports.module.css";

/** Every facility in use, live. */
const useAll = () => activeFacilities(useFacilities()).map(f => f.id);

export function ReportsTab({ user }: { user: User }) {
  const periods = usePeriods();
  const events = usePeriodEvents();
  const reports = useReports();
  const canManage = can(user, "facility.manage");
  const [closing, setClosing] = useState<Period | null>(null);
  const [reopening, setReopening] = useState<Period | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string>();

  return <div className={styles.page}>
    <header className={styles.head}>
      <div>
        <h2>Reports</h2>
        <p>{canManage ? "Close each month when its data is in, then save the report you share." : "Saved reports to view and download. Months are closed by the Org Admin."}</p>
      </div>
      {canManage ? <Button variant="primary" onClick={() => setSaving(true)}><FilePlus2 size={15} />Save a report</Button> : null}
    </header>
    {notice ? <p className={styles.notice} role="status">{notice}</p> : null}

    <Panel title="Months">
      <ul className={styles.months}>
        {periods.slice(0, 6).map(p => <MonthRow key={p.id} period={p} canManage={canManage} onClose={() => setClosing(p)} onReopen={() => setReopening(p)} />)}
      </ul>
      <details className={styles.ledger}>
        <summary>Closing history ({events.length})</summary>
        <ul>{events.map((ev, i) => <li key={i}><b>{periodLabel(ev.periodId)}</b> {ev.action} by {ev.by}, {ev.on}{ev.reason ? ` · ${ev.reason}` : ""}</li>)}</ul>
      </details>
    </Panel>

    <Panel title={`Saved reports · ${reports.length}`}>
      <ul className={styles.reports}>
        {reports.map(r => <li key={r.id}>
          <span className={styles.reportMain}><b>{r.name}</b><small>{r.scopeLabel} · saved {r.saved} by {r.savedBy}</small></span>
          <span className={`${styles.reportFigure} num`}>{formatAmount(r.tonnes, 1)} t<small>S1 {formatAmount(r.scope1, 1)} · S2 {formatAmount(r.scope2, 1)}</small></span>
          <span className={styles.reportBadges}>
            <StatusBadge status={r.status === "Closed period" ? "closed" : "open"} label={r.status === "Closed period" ? "Closed month" : "Draft"} />
            {r.coverage < 100 ? <StatusBadge status="missing" label={`${r.coverage}% in`} /> : null}
            {r.estimated ? <StatusBadge status="estimated" label={`${r.estimated} estimated`} /> : null}
          </span>
          <Button variant="secondary" size="sm" onClick={() => download(r)} aria-label={`Download ${r.name}`}><Download size={14} />CSV</Button>
        </li>)}
      </ul>
    </Panel>

    {closing ? <CloseDialog period={closing} user={user} onDone={msg => { setClosing(null); if (msg) setNotice(msg); }} /> : null}
    {reopening ? <ReopenDialog period={reopening} user={user} onDone={msg => { setReopening(null); if (msg) setNotice(msg); }} /> : null}
    {saving ? <SaveDialog user={user} onDone={msg => { setSaving(false); if (msg) setNotice(msg); }} /> : null}
  </div>;
}

/** One month with its readiness: sources in, estimates, what's still missing. */
function MonthRow({ period, canManage, onClose, onReopen }: { period: Period; canManage: boolean; onClose: () => void; onReopen: () => void }) {
  const e = useEmissions(useAll(), period.label);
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
          <li data-ok>{formatAmount(e.tonnes, 1)} tCO₂e · Scope 1 {formatAmount(e.scope1, 1)} · Scope 2 {formatAmount(e.scope2, 1)}</li>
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
    <DialogContent title={`Reopen ${period.label}?`} description="Engineers and Org Admins can change its data again. Reports already saved keep their figures.">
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
  const facilities = activeFacilities(useFacilities());
  const ALL = facilities.map(f => f.id);
  const [scopeId, setScopeId] = useState("all");
  const [periodId, setPeriodId] = useState(periods.find(p => p.closed)?.id ?? periods[0].id);
  const period = periods.find(p => p.id === periodId) ?? periods[0];
  const facility = facilities.find(f => f.id === scopeId);
  const e = useEmissions(scopeId === "all" ? ALL : [scopeId], period.label);
  function confirm() {
    const r = saveReport(user, e, { facilityId: facility?.id, label: facility?.name ?? "Organisation" }, period.closed);
    onDone(r.ok ? `"${r.report.name}" saved${period.closed ? "" : " as a draft: the month is still open"}.` : r.error);
  }
  return <Dialog open onOpenChange={o => { if (!o) onDone(); }}>
    <DialogContent title="Save a report" description="A dated copy of the inventory. Its figures don't change if the data is corrected later.">
      <div className={styles.dialogBody}>
        <Select label="For" value={scopeId} onValueChange={setScopeId} options={[{ value: "all", label: "The whole organisation" }, ...facilities.map(f => ({ value: f.id, label: f.name }))]} />
        <Select label="Month" value={periodId} onValueChange={setPeriodId} options={periods.slice(0, 12).map(p => ({ value: p.id, label: `${p.label}${p.closed ? "" : " (open)"}` }))} />
        <ul className={styles.checklist}>
          <li data-ok>{formatAmount(e.tonnes, 1)} tCO₂e · Scope 1 {formatAmount(e.scope1, 1)} · Scope 2 {formatAmount(e.scope2, 1)}</li>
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
  const lines = [["report", "scope", "month", "tco2e", "scope_1", "scope_2", "coverage_percent", "estimated_values", "status", "saved", "saved_by"],
    [r.name, r.scopeLabel, r.periodLabel, r.tonnes, r.scope1, r.scope2, r.coverage, r.estimated, r.status, r.saved, r.savedBy]];
  const csv = lines.map(l => l.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url; a.download = `${r.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`;
  a.click(); URL.revokeObjectURL(url);
}
