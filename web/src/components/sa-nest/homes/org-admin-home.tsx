"use client";

/*
 * Org Admin Home: run the organisation (IA.md §5). Everything across the organisation, with actions.
 * Every number is live from the records (lib/analytics.ts), so it matches Facilities and Emissions.
 */
import { useState } from "react";
import { Plus } from "lucide-react";
import { Badge, Button, KpiCard, Panel, Progress, SegmentedControl, StackedBarChart } from "@/components/ui";
import { orgAdminActions } from "@/mock";
import { activeFacilities, useFacilities } from "@/lib/people";
import { useEmissions } from "@/lib/analytics";
import type { ActionItem, ActionTarget, User } from "@/types/domain";
import { AddDataFlow } from "../add-data/add-data-flow";
import { ActionList, FacilityProgressList, OpenButton, ScopeSplit } from "./shared";
import styles from "./homes.module.css";

export function OrgAdminHome({ period, user, onNavigate }: { period: string; user: User; onNavigate?: (target: ActionTarget) => void }) {
  const [range, setRange] = useState("month");
  const [adding, setAdding] = useState<number | null>(null);
  const facilities = activeFacilities(useFacilities());
  const e = useEmissions(facilities.map(f => f.id), period);
  const share1 = e.tonnes ? Math.round((e.scope1 / e.tonnes) * 100) : 0;

  // Data actions first (live), then people and plan.
  const dataActions: ActionItem[] = [
    ...e.byFacility.filter(f => f.total && f.done < f.total).map(f => ({
      title: `${f.facility.name}: ${f.total - f.done} missing for ${e.periodLabel}`,
      detail: f.facility.engineers.length ? `Submitted by ${f.facility.engineers.join(", ")}` : f.facility.id === "org" ? "Organisation-wide: you enter this" : "No Engineer assigned yet",
      action: "Open", primary: !f.facility.engineers.length && f.facility.id !== "org", tone: "warning" as const, icon: "alert" as const, target: "facilities" as const,
    })),
    ...(e.estimated ? [{ title: `${e.estimated} estimated ${e.estimated === 1 ? "value" : "values"} to replace`, detail: "Swap in the bill when it arrives", action: "Open", tone: "info" as const, icon: "alert" as const, target: "facilities" as const }] : []),
  ];
  const actions = [...dataActions, ...orgAdminActions];

  return <>
    <section className={styles.kpis} aria-label="Key numbers">
      <KpiCard label={`${e.periodLabel.split(" ")[0]} emissions`} value={Math.round(e.tonnes * 10) / 10} decimals={1} suffix=" tCO₂e" change={e.monthChange} goodWhen="down"
        context={`From ${e.done} of ${e.total} sources${e.estimated ? ` · ${e.estimated} estimated` : ""}`} />
      <KpiCard label="Year to date" value={Math.round(e.ytd)} suffix=" tCO₂e" change={e.ytdChange} goodWhen="down" context={`${e.periodLabel.slice(-4)} so far · change is like-for-like, closed months`} />
      <KpiCard label="Data coverage" value={e.coverage} suffix="%" change={e.coverage === 100 ? "Complete" : e.coverage >= 75 ? "On track" : "Behind"} context={`${e.total - e.done} ${e.total - e.done === 1 ? "source" : "sources"} still missing`}>
        <Progress value={e.coverage} aria-label="Data coverage" data-remainder="hatch" className={styles.coverage} />
      </KpiCard>
      <KpiCard label="Scope 1 share" value={share1} suffix="%" context={`Scope 2 (location-based) is the other ${100 - share1}%`}>
        <ScopeSplit scope1={share1} scope2={100 - share1} />
      </KpiCard>
    </section>

    <div className={styles.grid}>
      <Panel title="Monthly emissions" actions={<>
        <SegmentedControl label="Range" value={range} onValueChange={setRange} options={[{ value: "month", label: "Month" }, { value: "year", label: "Year" }]} className={styles.hideMobile} />
        <OpenButton label="Open Emissions" onClick={() => onNavigate?.("emissions")} />
      </>}>
        <StackedBarChart data={range === "year" ? e.series : e.series.slice(-6)} />
      </Panel>
      <Panel title="Needs action" actions={<Badge tone="warning" size="sm">{actions.length}</Badge>}>
        <ActionList items={actions} onNavigate={onNavigate} />
      </Panel>
    </div>

    <Panel title={`Facilities · ${e.periodLabel}`} className={styles.below} actions={<>
      <Button variant="primary" size="sm" onClick={() => setAdding(Date.now())}><Plus size={14} />Add data</Button>
      <OpenButton label="Open Facilities" onClick={() => onNavigate?.("facilities")} />
    </>}>
      <FacilityProgressList items={e.byFacility} />
    </Panel>
    {adding ? <AddDataFlow key={adding} open onOpenChange={o => { if (!o) setAdding(null); }} facilities={facilities} month={period} start={{}} user={user} /> : null}
  </>;
}
