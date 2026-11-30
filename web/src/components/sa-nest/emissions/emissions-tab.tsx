"use client";

/*
 * Emissions tab (IA.md §3): Org Admin and CXO see the organisation; Managers see their facilities. Read-only for all.
 *   Totals      tCO₂e, Scope 1, Scope 2 (location-based), Scope 3 (value chain), data quality (coverage, estimates)
 *   Trend       12 months by scope; the open month is marked incomplete, never read as a drop
 *   Viewing     a clear level: Consolidated (all organisations) → Organisation → Facility. The Organisation picker is
 *               the same choice as the top-bar switcher (lib/organisations useOrgScope), so the whole app follows it.
 *   Drill-down  by organisation → by facility → by activity → by asset → its records (click any row; breadcrumb back)
 *   Records     every record in view, newest first, with a CSV export
 * A month shows that month; "FY 2026 (year to date)" adds up January to the latest month.
 * All figures come from the records (lib/analytics.ts recordTonnes), the same as Home and the facility pages.
 */
import { useState } from "react";
import { Building2, Download, FileText, Layers, LayoutGrid } from "lucide-react";
import { Breadcrumb, Button, DataTable, EmissionValue, EstimatedBadge, Panel, SegmentedControl, Select, StackedBarChart, StatusBadge, formatAmount, formatQuantity, type DataColumn } from "@/components/ui";
import { activityOrder, activityTypes, periodLabel } from "@/mock";
import { activeFacilities, getFacilities, useFacilities } from "@/lib/people";
import { ALL_ORGS, setOrgScope, useOrgScope, useOrganisations, useScopedFacilities } from "@/lib/organisations";
import { ORG_WIDE } from "@/lib/roles";
import { recordTonnes, useEmissions } from "@/lib/analytics";
import { useAssets } from "@/lib/assets";
import { usePeriods } from "@/lib/periods";
import { currentVersion, useRecords } from "@/lib/records";
import { can } from "@/lib/roles";
import { periodFor } from "@/lib/sources";
import type { ActivityRecord, ActivityTypeId, Asset, User } from "@/types/domain";
import { SourceImage } from "../add-data/source-card";
import styles from "./emissions.module.css";

type ScopeFilter = "all" | "1" | "2" | "3";
interface RecordRow extends Record<string, unknown> {
  id: string; periodId: string; facility: string; asset: string; code?: string; activityTypeId: ActivityTypeId; scope: 1 | 2 | 3;
  value: number; unit: string; tonnes: number; estimated: boolean; nothingUsed: boolean; enteredBy: string; evidence?: string;
}

export function EmissionsTab({ user, period }: { user: User; period: string }) {
  const visible = useScopedFacilities().filter(f => can(user, "facility.view", f.id));
  const facilities = getFacilities();
  const allActive = activeFacilities(useFacilities());
  const orgs = useOrganisations();
  const orgScope = useOrgScope();
  const canSwitchOrg = user.role === "org-admin";
  const org = orgs.find(o => o.id === orgScope);
  const [chosenFacility, setFacilityId] = useState("all");
  // A facility from another organisation (after switching) falls back to all facilities.
  const facilityId = chosenFacility === "all" || visible.some(f => f.id === chosenFacility) ? chosenFacility : "all";
  const facility = visible.find(f => f.id === facilityId);
  const consolidated = orgScope === ALL_ORGS && facilityId === "all";
  const level = facility ? "Facility" : consolidated ? "Consolidated" : user.role === "manager" ? "Your facilities" : "Organisation";
  const levelName = facility ? facility.name : consolidated ? "All organisations" : user.role === "manager" ? `${visible.length} ${visible.length === 1 ? "facility" : "facilities"}` : org?.name ?? "";
  const chooseOrg = (id: string) => { setOrgScope(id); setFacilityId("all"); setActivityId(null); setAssetId(null); };
  const chooseFacility = (id: string) => { setFacilityId(id); setActivityId(null); setAssetId(null); };
  const [scope, setScope] = useState<ScopeFilter>("all");
  const [activityId, setActivityId] = useState<ActivityTypeId | null>(null);
  const [assetId, setAssetId] = useState<string | null>(null);
  const ids = facilityId === "all" ? visible.map(f => f.id) : [facilityId];
  const e = useEmissions(ids, period);
  const assets = useAssets();
  const records = useRecords();
  const periods = usePeriods();
  const p = periodFor(period);
  const ytd = period !== p.label; // a range such as "FY 2026 (year to date)"
  const inPeriod = (r: ActivityRecord) => (ytd ? r.period.startsWith(p.id.slice(0, 4)) && r.period <= p.id : r.period === p.id);
  const assetById = new Map(assets.map(a => [a.id, a]));
  const scoped = (r: ActivityRecord) => scope === "all" || String(activityTypes[r.activityTypeId].scope) === scope;

  // Everything in view, before the drill filters.
  const base = records.filter(r => ids.includes(r.facilityId) && inPeriod(r) && scoped(r));
  const drilled = base.filter(r => (!activityId || r.activityTypeId === activityId) && (!assetId || r.assetId === assetId));
  const t = (list: ActivityRecord[]) => list.reduce((sum, r) => sum + recordTonnes(r, assetById.get(r.assetId)), 0);
  const total = t(drilled);
  const s1 = t(drilled.filter(r => activityTypes[r.activityTypeId].scope === 1));
  const s2 = t(drilled.filter(r => activityTypes[r.activityTypeId].scope === 2));
  const s3 = t(drilled.filter(r => activityTypes[r.activityTypeId].scope === 3));
  const estimated = drilled.filter(r => currentVersion(r).basis === "estimated").length;

  const byFacility = visible.filter(f => ids.includes(f.id)).map(f => {
    const list = base.filter(r => r.facilityId === f.id);
    return { id: f.id, name: f.name, tonnes: t(list), s1: t(list.filter(r => activityTypes[r.activityTypeId].scope === 1)), s2: t(list.filter(r => activityTypes[r.activityTypeId].scope === 2)), s3: t(list.filter(r => activityTypes[r.activityTypeId].scope === 3)), cov: e.byFacility.find(x => x.facility.id === f.id) };
  }).filter(f => f.tonnes > 0 || facilityId !== "all").sort((a, b) => b.tonnes - a.tonnes);
  // All organisations: each organisation's share (its facilities' records).
  const byOrg = consolidated ? orgs.map(o => {
    const inOrg = new Set(allActive.filter(f => f.orgId === o.id).map(f => f.id));
    const list = base.filter(r => inOrg.has(r.facilityId));
    return { id: o.id, name: o.name, mark: o.mark, facilities: allActive.filter(f => f.orgId === o.id && f.id !== ORG_WIDE).length, tonnes: t(list),
      s1: t(list.filter(r => activityTypes[r.activityTypeId].scope === 1)), s2: t(list.filter(r => activityTypes[r.activityTypeId].scope === 2)), s3: t(list.filter(r => activityTypes[r.activityTypeId].scope === 3)) };
  }).sort((a, b) => b.tonnes - a.tonnes) : [];
  const byActivity = activityOrder.map(id => ({ id, tonnes: t(base.filter(r => r.activityTypeId === id)) })).filter(a => a.tonnes > 0).sort((a, b) => b.tonnes - a.tonnes);
  const byAsset = activityId ? [...new Set(base.filter(r => r.activityTypeId === activityId).map(r => r.assetId))]
    .map(id => ({ asset: assetById.get(id) as Asset, tonnes: t(base.filter(r => r.assetId === id && r.activityTypeId === activityId)) }))
    .filter(a => a.asset).sort((a, b) => b.tonnes - a.tonnes) : [];
  const series = e.series.map(m => ({ ...m, scope1: scope === "all" || scope === "1" ? m.scope1 : 0, scope2: scope === "all" || scope === "2" ? m.scope2 : 0, scope3: scope === "all" || scope === "3" ? m.scope3 : 0 }));

  const rows: RecordRow[] = drilled.map(r => {
    const v = currentVersion(r);
    const a = assetById.get(r.assetId);
    return {
      id: r.id, periodId: r.period, facility: facilities.find(f => f.id === r.facilityId)?.name ?? r.facilityId,
      asset: a?.refrigerant ? `${a.name} (${a.refrigerant})` : a?.name ?? r.assetId, code: a?.code, activityTypeId: r.activityTypeId,
      scope: activityTypes[r.activityTypeId].scope, value: v.value, unit: v.unit, tonnes: recordTonnes(r, a),
      estimated: v.basis === "estimated", nothingUsed: Boolean(v.nothingUsed), enteredBy: r.versions[0].by, evidence: v.evidence,
    };
  }).sort((a, b) => b.periodId.localeCompare(a.periodId) || b.tonnes - a.tonnes);

  function exportCsv() {
    const header = ["month", "facility", "asset", "plate_or_id", "activity", "scope", "quantity", "unit", "tco2e", "basis", "entered_by", "evidence"];
    const lines = [header, ...rows.map(r => [r.periodId, r.facility, r.asset, r.code ?? "", activityTypes[r.activityTypeId].label, r.scope, r.value, r.unit, r.tonnes.toFixed(3), r.estimated ? "estimated" : "actual", r.enteredBy, r.evidence ?? ""])];
    const csv = lines.map(l => l.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url; link.download = `emissions-${(facility ? facility.name : consolidated ? "all-organisations" : org?.name ?? "organisation").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${ytd ? `${p.id.slice(0, 4)}-ytd` : p.id}.csv`;
    link.click(); URL.revokeObjectURL(url);
  }

  // Breadcrumb: organisation level → facility → activity → asset. Each step goes back up.
  const crumbs = [
    ...(canSwitchOrg ? [{ label: "All organisations", onClick: () => chooseOrg(ALL_ORGS) }] : []),
    ...(org ? [{ label: user.role === "manager" ? "Your facilities" : org.name, onClick: () => chooseFacility("all") }]
      // Drilled into a facility from All organisations: show its organisation too.
      : facility && canSwitchOrg ? [{ label: orgs.find(o => o.id === facility.orgId)?.name ?? "", onClick: () => chooseOrg(facility.orgId) }] : []),
    ...(facility ? [{ label: facility.name, onClick: () => { setActivityId(null); setAssetId(null); } }] : []),
    ...(activityId ? [{ label: activityTypes[activityId].label, onClick: () => setAssetId(null) }] : []),
    ...(assetId ? [{ label: assetById.get(assetId)?.name ?? "" }] : []),
  ];
  const columns: DataColumn<RecordRow>[] = [
    { key: "periodId", label: "Month", sortable: true, render: (_, r) => periodLabel(r.periodId) },
    { key: "facility", label: "Facility", sortable: true },
    { key: "asset", label: "Asset", render: (_, r) => <span className={styles.cellAsset}><SourceImage kind={r.activityTypeId} size={28} /><span><b>{r.asset}</b><small>{[r.code, activityTypes[r.activityTypeId].label].filter(Boolean).join(" · ")}</small></span></span> },
    { key: "value", label: "Amount", numeric: true, sortable: true, render: (_, r) => <span className="num">{r.nothingUsed || !r.value ? "Nothing used" : `${formatQuantity(r.value)} ${r.unit}`}</span> },
    { key: "tonnes", label: "tCO₂e", numeric: true, sortable: true, render: v => <span className="num">{formatAmount(v as number, 2)}</span> },
    { key: "estimated", label: "Basis", render: (_, r) => r.estimated ? <EstimatedBadge /> : <span className={styles.muted}>Actual</span> },
    { key: "evidence", label: "Evidence", render: v => v ? <span className={styles.evidence}><FileText size={13} aria-hidden="true" />{String(v)}</span> : <span className={styles.muted}>None</span> },
  ];
  const max = (list: { tonnes: number }[]) => Math.max(1e-9, ...list.map(x => x.tonnes));

  return <div className={styles.page}>
    <header className={styles.head}>
      <div>
        <h2>Emissions</h2>
        <p>{ytd ? period : p.label}{!ytd && !periods.find(x => x.id === p.id)?.closed ? " · still being collected" : ""} · Scope 2 is location-based · view only</p>
      </div>
      <Button variant="secondary" onClick={exportCsv}><Download size={15} />Export CSV</Button>
    </header>

    <section className={styles.viewing} aria-label="What you're viewing">
      <div className={styles.viewingHead}>
        <span className={styles.levelIcon} aria-hidden="true">{facility ? <Building2 size={18} /> : consolidated ? <LayoutGrid size={18} /> : <Layers size={18} />}</span>
        <span className={styles.viewingTitle}><small>{level} level</small><b>{levelName}</b></span>
        <Breadcrumb items={crumbs} ariaLabel="Where you are" />
      </div>
      <div className={styles.filters}>
        {canSwitchOrg ? <div className={styles.filter}><Select label="Organisation" value={orgScope} onValueChange={chooseOrg}
          options={[{ value: ALL_ORGS, label: "All organisations (consolidated)" }, ...orgs.map(o => ({ value: o.id, label: o.name }))]} /></div> : null}
        {visible.length > 1 ? <div className={styles.filter}><Select label="Facility" value={facilityId} onValueChange={chooseFacility}
          options={[{ value: "all", label: user.role === "manager" ? "All your facilities" : "All facilities" },
            ...visible.map(f => ({ value: f.id, label: f.id === ORG_WIDE ? "Organisation-wide (fleet, travel)" : orgScope === ALL_ORGS ? `${f.name} · ${orgs.find(o => o.id === f.orgId)?.name ?? ""}` : f.name }))]} /></div> : null}
        <div className={styles.filterScope}>
          <span className={styles.filterLabel}>Scope</span>
          <SegmentedControl label="Scope" value={scope} onValueChange={v => { setScope(v as ScopeFilter); setActivityId(null); setAssetId(null); }}
            options={[{ value: "all", label: "All scopes" }, { value: "1", label: "Scope 1" }, { value: "2", label: "Scope 2" }, { value: "3", label: "Scope 3" }]} />
        </div>
      </div>
    </section>

    <section className={styles.tiles} aria-label="Totals">
      <div className={styles.tile}><span>{assetId ? assetById.get(assetId)?.name : activityId ? activityTypes[activityId].label : "Total"}</span><EmissionValue value={Math.round(total * 10) / 10} size="md" /></div>
      <div className={styles.tile}><span>Scope 1 · fuel and refrigerants</span><EmissionValue value={Math.round(s1 * 100) / 100} decimals={2} size="md" /></div>
      <div className={styles.tile}><span>Scope 2 · energy bought</span><EmissionValue value={Math.round(s2 * 100) / 100} decimals={2} size="md" /></div>
      <div className={styles.tile}><span>Scope 3 · value chain</span><EmissionValue value={Math.round(s3 * 100) / 100} decimals={2} size="md" /></div>
      <div className={styles.tile}><span>Data quality</span><b className="num">{ytd ? `${drilled.length} records` : `${e.coverage}% in`}</b>
        <small>{ytd ? "January to date" : `${e.done} of ${e.total} sources`}{estimated ? ` · ${estimated} estimated` : " · no estimates"}</small></div>
    </section>

    <Panel title={`Last 12 months · ${levelName}${scope === "all" ? "" : ` · Scope ${scope}`}`}>
      <StackedBarChart data={series} />
    </Panel>

    {consolidated && !activityId ? <Panel title="By organisation">
      <ul className={styles.bars}>
        {byOrg.map(o => <li key={o.id}>
          <button type="button" onClick={() => chooseOrg(o.id)} aria-label={`Open ${o.name}`}>
            <span className={styles.barName}><span className={styles.orgMark} aria-hidden="true">{o.mark}</span><span><b>{o.name}</b><small>{o.facilities} facilities · {formatAmount(o.s1, 1)} t Scope 1 · {formatAmount(o.s2, 1)} t Scope 2 · {formatAmount(o.s3, 1)} t Scope 3</small></span></span>
            <span className={styles.bar}><i data-scope="1" style={{ width: `${(o.s1 / max(byOrg)) * 100}%` }} /><i data-scope="2" style={{ width: `${(o.s2 / max(byOrg)) * 100}%` }} /><i data-scope="3" style={{ width: `${(o.s3 / max(byOrg)) * 100}%` }} /></span>
            <span className={`${styles.barValue} num`}>{formatAmount(o.tonnes, 1)} t<small>{Math.round((o.tonnes / (t(base) || 1)) * 100)}%</small></span>
          </button>
        </li>)}
      </ul>
    </Panel> : null}

    <div className={styles.grid}>
      {facilityId === "all" && !activityId ? <Panel title={consolidated ? "By facility, every organisation" : "By facility"}>
        <ul className={styles.bars}>
          {byFacility.map(f => <li key={f.id}>
            <button type="button" onClick={() => setFacilityId(f.id)} aria-label={`Drill into ${f.name}`}>
              <span className={styles.barName}><b>{f.name}</b><small>{consolidated ? `${orgs.find(o => o.id === visible.find(v => v.id === f.id)?.orgId)?.name} · ` : ""}{formatAmount(f.s1, 1)} t Scope 1 · {formatAmount(f.s2, 1)} t Scope 2 · {formatAmount(f.s3, 1)} t Scope 3{f.cov && !ytd ? ` · ${f.cov.done} of ${f.cov.total} in` : ""}</small></span>
              <span className={styles.bar}><i data-scope="1" style={{ width: `${(f.s1 / max(byFacility)) * 100}%` }} /><i data-scope="2" style={{ width: `${(f.s2 / max(byFacility)) * 100}%` }} /><i data-scope="3" style={{ width: `${(f.s3 / max(byFacility)) * 100}%` }} /></span>
              <span className={`${styles.barValue} num`}>{formatAmount(f.tonnes, 1)} t<small>{Math.round((f.tonnes / (t(base) || 1)) * 100)}%</small></span>
            </button>
          </li>)}
        </ul>
      </Panel> : null}

      {!activityId ? <Panel title="By activity">
        <ul className={styles.bars}>
          {byActivity.map(a => <li key={a.id}>
            <button type="button" onClick={() => setActivityId(a.id)} aria-label={`Drill into ${activityTypes[a.id].label}`}>
              <span className={styles.barName}><SourceImage kind={a.id} size={28} /><span><b>{activityTypes[a.id].label}</b><small>Scope {activityTypes[a.id].scope} · {activityTypes[a.id].category}</small></span></span>
              <span className={styles.bar}><i data-scope={activityTypes[a.id].scope} style={{ width: `${(a.tonnes / max(byActivity)) * 100}%` }} /></span>
              <span className={`${styles.barValue} num`}>{formatAmount(a.tonnes, 1)} t<small>{Math.round((a.tonnes / (t(base) || 1)) * 100)}%</small></span>
            </button>
          </li>)}
        </ul>
      </Panel> : <Panel title={`${activityTypes[activityId].label} by asset`}>
        <ul className={styles.bars}>
          {byAsset.map(a => <li key={a.asset.id} data-active={a.asset.id === assetId || undefined}>
            <button type="button" onClick={() => setAssetId(a.asset.id === assetId ? null : a.asset.id)} aria-label={`Show records for ${a.asset.name}`}>
              <span className={styles.barName}><span><b>{a.asset.name}</b><small>{[a.asset.code, facilities.find(f => f.id === a.asset.facilityId)?.name, a.asset.archived ? "archived" : undefined].filter(Boolean).join(" · ")}</small></span></span>
              <span className={styles.bar}><i data-scope={activityTypes[activityId].scope} style={{ width: `${(a.tonnes / max(byAsset)) * 100}%` }} /></span>
              <span className={`${styles.barValue} num`}>{formatAmount(a.tonnes, 2)} t</span>
            </button>
          </li>)}
        </ul>
      </Panel>}
    </div>

    <Panel title={`Records · ${rows.length}`} actions={estimated ? <StatusBadge status="estimated" label={`${estimated} estimated`} /> : undefined}>
      <DataTable<RecordRow> rows={rows} columns={columns} rowKey="id" caption="Records in view" itemName={{ one: "record", other: "records" }} emptyMessage="No records for this selection." />
    </Panel>
  </div>;
}
