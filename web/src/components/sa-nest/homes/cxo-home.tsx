"use client";

/*
 * CXO Home: the footprint at a glance (IA.md §5). Whole organisation, read-only: no Assign, no Add data.
 * Answers: how much, where from, can I trust it, and where is the report. Live from lib/analytics.ts.
 */
import { FileText } from "lucide-react";
import { KpiCard, Panel, Progress, StackedBarChart } from "@/components/ui";
import { useScopedFacilities } from "@/lib/organisations";
import { useEmissions } from "@/lib/analytics";
import { useReports } from "@/lib/reports";
import type { ActionTarget } from "@/types/domain";
import { DownloadButton, FacilityProgressList, OpenButton, ScopeSplit } from "./shared";
import styles from "./homes.module.css";

export function CxoHome({ period, onNavigate }: { period: string; onNavigate?: (target: ActionTarget) => void }) {
  const e = useEmissions(useScopedFacilities().map(f => f.id), period);
  const reports = useReports().slice(0, 3);
  const share1 = e.tonnes ? Math.round((e.scope1 / e.tonnes) * 100) : 0;
  const share3 = e.tonnes ? Math.round((e.scope3 / e.tonnes) * 100) : 0;
  const ranked = [...e.byFacility].filter(f => f.tonnes > 0).sort((a, b) => b.tonnes - a.tonnes);
  const top = ranked[0]?.tonnes || 1;

  return <>
    <section className={styles.kpis} aria-label="Key numbers">
      <KpiCard label={`${e.periodLabel.split(" ")[0]} emissions`} value={Math.round(e.tonnes * 10) / 10} decimals={1} suffix=" tCO₂e" change={e.monthChange} goodWhen="down" context={`From ${e.done} of ${e.total} sources`} />
      <KpiCard label="Year to date" value={Math.round(e.ytd)} suffix=" tCO₂e" change={e.ytdChange} goodWhen="down" context={`${e.periodLabel.slice(-4)} so far · change is like-for-like, closed months`} />
      <KpiCard label="Data confidence" value={e.coverage} suffix="%" change={e.coverage >= 90 ? "High" : "Still collecting"} context={`Sources in this month${e.estimated ? ` · ${e.estimated} estimated` : ""}`}>
        <Progress value={e.coverage} aria-label="Data confidence" data-remainder="hatch" className={styles.coverage} />
      </KpiCard>
      <KpiCard label="Scope 3 share" value={share3} suffix="%" context={`Value chain · Scope 1 ${share1}% · Scope 2 ${100 - share1 - share3}% (location-based)`}>
        <ScopeSplit scope1={e.scope1} scope2={e.scope2} scope3={e.scope3} />
      </KpiCard>
    </section>

    <div className={styles.grid}>
      <Panel title="Monthly emissions" actions={<OpenButton label="Open Emissions" onClick={() => onNavigate?.("emissions")} />}>
        <StackedBarChart data={e.series} />
      </Panel>
      <Panel title="Where it comes from" actions={<OpenButton label="Open Organisation" onClick={() => onNavigate?.("facilities")} />}>
        <ul className={styles.rankList}>
          {ranked.map(f => <li key={f.facility.id}>
            <span className={styles.rankName}>{f.facility.name}</span>
            <span className={styles.rankBar}><span style={{ width: `${(f.tonnes / top) * 100}%` }} /></span>
            <span className={`${styles.rankValue} num`}>{f.tonnes.toFixed(1)} t<small>{Math.round((f.tonnes / (e.tonnes || 1)) * 100)}%</small></span>
          </li>)}
        </ul>
      </Panel>
    </div>

    <div className={`${styles.grid} ${styles.below}`}>
      <Panel title="Data coverage by facility">
        <FacilityProgressList items={e.byFacility} />
      </Panel>
      <Panel title="Latest reports" actions={<OpenButton label="Open Reports" onClick={() => onNavigate?.("reports")} />}>
        <ul className={styles.reportList}>
          {reports.map(r => <li key={r.id}>
            <span className={styles.reportIcon}><FileText size={15} aria-hidden="true" /></span>
            <div className={styles.todoText}>{r.name}<small>{r.scopeLabel} · saved {r.saved} · {r.status}</small></div>
            <DownloadButton label={`Download ${r.name}`} />
          </li>)}
        </ul>
      </Panel>
    </div>
  </>;
}
