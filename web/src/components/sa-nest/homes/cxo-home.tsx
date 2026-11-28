"use client";

/*
 * CXO Home: the footprint at a glance (IA.md §5). Whole organisation, read-only: no Assign, no Add data.
 * Answers: how much, where from, can I trust it, and where is the report.
 */
import { FileText } from "lucide-react";
import { facilities, orgKpis, orgMonthly, reports } from "@/mock";
import { DownloadButton, FacilityProgressList, OpenButton, ScopeSplit } from "./shared";
import styles from "./homes.module.css";
import { KpiCard, Progress, Panel, StackedBarChart } from "@/components/ui";

export function CxoHome({ period }: { period: string }) {
  const k = orgKpis;
  const coverage = Math.round((k.sourcesSubmitted / k.sourcesTotal) * 100);
  const month = period.split(" ")[0];
  const ranked = [...facilities].sort((a, b) => b.tonnes - a.tonnes);
  const total = ranked.reduce((sum, f) => sum + f.tonnes, 0);
  return <>
    <section className={styles.kpis} aria-label="Key numbers">
      <KpiCard label={`${month} emissions`} value={k.monthTotal} decimals={1} suffix=" tCO₂e" context={`Based on ${k.sourcesSubmitted} of ${k.sourcesTotal} sources`} />
      <KpiCard label="Year to date" value={k.yearToDate} suffix=" tCO₂e" change={k.yearChange} goodWhen="down" context="FY 2026 vs same months of 2025" />
      <KpiCard label="Data confidence" value={coverage} suffix="%" change={coverage >= 90 ? "High" : "Still collecting"} context="Share of sources submitted this month">
        <Progress value={coverage} aria-label="Data confidence" data-remainder="hatch" className={styles.coverage} />
      </KpiCard>
      <KpiCard label="Scope 1 share" value={k.scope1Share} suffix="%" context={`Scope 2 (location-based) is the other ${k.scope2Share}%`}>
        <ScopeSplit scope1={k.scope1Share} scope2={k.scope2Share} />
      </KpiCard>
    </section>

    <div className={styles.grid}>
      <Panel title="Monthly emissions" actions={<OpenButton label="Open Emissions" />}>
        <StackedBarChart data={orgMonthly} />
      </Panel>
      <Panel title="Where it comes from" actions={<OpenButton label="Open Facilities" />}>
        <ul className={styles.rankList}>
          {ranked.map(f => <li key={f.id}>
            <span className={styles.rankName}>{f.name}</span>
            <span className={styles.rankBar}><span style={{ width: `${(f.tonnes / ranked[0].tonnes) * 100}%` }} /></span>
            <span className={`${styles.rankValue} num`}>{f.tonnes.toFixed(1)} t<small>{Math.round((f.tonnes / total) * 100)}%</small></span>
          </li>)}
        </ul>
      </Panel>
    </div>

    <div className={`${styles.grid} ${styles.below}`}>
      <Panel title="Data coverage by facility">
        <FacilityProgressList items={facilities} />
      </Panel>
      <Panel title="Latest reports" actions={<OpenButton label="Open Reports" />}>
        <ul className={styles.reportList}>
          {reports.map(r => <li key={r.name}>
            <span className={styles.reportIcon}><FileText size={15} aria-hidden="true" /></span>
            <div className={styles.todoText}>{r.name}<small>{r.scope} · saved {r.saved} · {r.status}</small></div>
            <DownloadButton label={`Download ${r.name}`} />
          </li>)}
        </ul>
      </Panel>
    </div>
  </>;
}
