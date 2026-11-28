"use client";

/*
 * Org Admin Home: run the organisation (IA.md §5). Everything across the organisation, with actions.
 * Arc: MetricCard, Progress, Badge, SegmentedControl. SA Nest: Panel, StackedBarChart.
 */
import { useState } from "react";
import { facilities, orgAdminActions, orgKpis, orgMonthly } from "@/mock";
import { ActionList, FacilityProgressList, OpenButton, ScopeSplit } from "./shared";
import styles from "./homes.module.css";
import { Plus } from "lucide-react";
import { Badge, Button, KpiCard, Progress, SegmentedControl, Panel, StackedBarChart } from "@/components/ui";
import { AddDataFlow } from "../add-data/add-data-flow";
import type { User } from "@/types/domain";

export function OrgAdminHome({ period, user }: { period: string; user: User }) {
  const [range, setRange] = useState("month");
  const [adding, setAdding] = useState<number | null>(null);
  const [view, setView] = useState("cards");
  const k = orgKpis;
  const coverage = Math.round((k.sourcesSubmitted / k.sourcesTotal) * 100);
  const month = period.split(" ")[0];
  return <>
    <section className={styles.kpis} aria-label="Key numbers">
      <KpiCard label={`${month} emissions`} value={k.monthTotal} decimals={1} suffix=" tCO₂e" context={`Based on ${k.sourcesSubmitted} of ${k.sourcesTotal} sources`} />
      <KpiCard label="Year to date" value={k.yearToDate} suffix=" tCO₂e" change={k.yearChange} goodWhen="down" context="FY 2026 vs same months of 2025" />
      <KpiCard label="Data coverage" value={coverage} suffix="%" change="On track" context={`${k.sourcesTotal - k.sourcesSubmitted} sources still missing`}>
        <Progress value={coverage} aria-label="Data coverage" data-remainder="hatch" className={styles.coverage} />
      </KpiCard>
      <KpiCard label="Scope 1 share" value={k.scope1Share} suffix="%" context={`Scope 2 (location-based) is the other ${k.scope2Share}%`}>
        <ScopeSplit scope1={k.scope1Share} scope2={k.scope2Share} />
      </KpiCard>
    </section>

    <div className={styles.grid}>
      <Panel title="Monthly emissions" actions={<>
        <SegmentedControl label="Range" value={range} onValueChange={setRange} options={[{ value: "month", label: "Month" }, { value: "year", label: "Year" }]} className={styles.hideMobile} />
        <OpenButton label="Open Emissions" />
      </>}>
        <StackedBarChart data={orgMonthly} />
      </Panel>
      <Panel title="Needs action" actions={<Badge tone="warning" size="sm">{orgAdminActions.length}</Badge>}>
        <ActionList items={orgAdminActions} />
      </Panel>
    </div>

    <Panel title="Facilities this month" className={styles.below} actions={<>
      <Button variant="primary" size="sm" onClick={() => setAdding(Date.now())}><Plus size={14} />Add data</Button>
      <SegmentedControl label="View" value={view} onValueChange={setView} options={[{ value: "cards", label: "Cards" }, { value: "table", label: "Table" }]} className={styles.hideMobile} />
      <OpenButton label="Open Facilities" />
    </>}>
      <FacilityProgressList items={facilities} />
    </Panel>
    {adding ? <AddDataFlow key={adding} open onOpenChange={o => { if (!o) setAdding(null); }} facilities={facilities} month={period} start={{}} user={user} /> : null}
  </>;
}
