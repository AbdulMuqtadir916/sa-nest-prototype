"use client";

/*
 * Facility page (IA.md §3, specs/facility-page.md): the facility card once, then
 *   Overview         this month's emissions by scope and activity, completeness, estimates
 *   Data collection  the same screen Engineers use (Scope 1 / Scope 2, needs data / done, history)
 *   Assets           the register: vehicles, equipment, meters; Org Admins add and archive
 *   People           who manages it and who submits (not for Organisation-wide)
 * Organisation-wide (the fleet) has no People tab: only the Org Admin enters it, the CXO views it.
 */
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Avatar, Breadcrumb, EmissionValue, ReadOnlyNotice, StackedBarChart, StatusBadge, Tabs, TabsContent, TabsList, TabsTrigger, formatAmount } from "@/components/ui";
import { activityOrder, activityTypes } from "@/mock";
import { ORG_WIDE, can } from "@/lib/roles";
import { useEmissions } from "@/lib/analytics";
import { periodFor, progressOf, tonnesOf, useSources } from "@/lib/sources";
import type { Facility, User } from "@/types/domain";
import { DataCollection } from "../add-data/data-collection";
import { FacilityContext } from "../add-data/facility-context";
import { SourceImage } from "../add-data/source-card";
import { AssetsPanel } from "./assets-panel";
import styles from "./facilities.module.css";

export function FacilityPage({ facility, user, period, onBack }: { facility: Facility; user: User; period: string; onBack: () => void }) {
  const periodInfo = periodFor(period);
  const sources = useSources(facility.id, periodInfo.id);
  const progress = progressOf(sources);
  const canAdd = can(user, "data.add", facility.id);
  const orgWide = facility.id === ORG_WIDE;
  const [tab, setTab] = useState("overview");

  return <div className={styles.page}>
    <div className={styles.pageTop}>
      <button type="button" className={styles.back} onClick={onBack}><ArrowLeft size={15} aria-hidden="true" />All facilities</button>
      <Breadcrumb items={[{ label: user.role === "manager" ? "Your facilities" : "Facilities", onClick: onBack }, { label: facility.name }]} />
    </div>

    <FacilityContext facility={facility} month={period} progress={progress} />
    {!canAdd ? <ReadOnlyNotice reason="view-only">{orgWide ? "Organisation-wide data is entered by the Org Admin. You can view everything here." : "You can see everything at this facility. Its Engineers and the Org Admin add the data."}</ReadOnlyNotice> : null}

    <Tabs value={tab} onValueChange={setTab}>
      <TabsList aria-label={`${facility.name} sections`}>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="collect">Data collection</TabsTrigger>
        <TabsTrigger value="assets">Assets</TabsTrigger>
        {!orgWide ? <TabsTrigger value="people">People</TabsTrigger> : null}
      </TabsList>

      <TabsContent value="overview"><Overview facility={facility} period={period} sources={sources} /></TabsContent>
      <TabsContent value="collect">
        <DataCollection facility={facility} facilities={[facility]} month={period} canAdd={canAdd} user={user} showContext={false} />
      </TabsContent>
      <TabsContent value="assets"><AssetsPanel facility={facility} user={user} period={period} /></TabsContent>
      {!orgWide ? <TabsContent value="people"><People facility={facility} /></TabsContent> : null}
    </Tabs>
  </div>;
}

/** This month's emissions, a 12-month trend and where it comes from. Also the Engineer's Overview tab. */
export function Overview({ facility, period, sources }: { facility: Facility; period: string; sources: ReturnType<typeof useSources> }) {
  const p = progressOf(sources);
  const trend = useEmissions([facility.id], period).series;
  const tonnes = (scope: 1 | 2) => sources.filter(s => s.scope === scope && s.current).reduce((sum, s) => sum + tonnesOf(s), 0);
  const rows = activityOrder.map(id => {
    const list = sources.filter(s => s.activityTypeId === id && !s.notApplicable);
    const na = sources.find(s => s.activityTypeId === id && s.notApplicable)?.notApplicable;
    return { type: activityTypes[id], list, na, done: list.filter(s => s.current).length, tonnes: list.reduce((sum, s) => sum + tonnesOf(s), 0) };
  }).filter(r => r.list.length || r.na);
  const max = Math.max(1, ...rows.map(r => r.tonnes));

  return <div className={styles.overview}>
    <div className={styles.tiles}>
      <div className={styles.tile}><span>{period} so far</span><EmissionValue value={Math.round(p.tonnes * 10) / 10} size="md" basis={`From ${p.done} of ${p.total} sources`} /></div>
      <div className={styles.tile}><span>Scope 1 · fuel and refrigerants</span><EmissionValue value={Math.round(tonnes(1) * 100) / 100} decimals={2} size="md" /></div>
      <div className={styles.tile}><span>Scope 2 · energy bought</span><EmissionValue value={Math.round(tonnes(2) * 100) / 100} decimals={2} size="md" /></div>
      <div className={styles.tile}><span>Still missing</span><b className="num">{p.total - p.done}</b>
        <small>{p.estimated ? `${p.estimated} estimated value${p.estimated === 1 ? "" : "s"} to replace with bills` : "Missing is shown as missing, never 0"}</small></div>
    </div>

    <section className={styles.byActivity} aria-label="Last 12 months">
      <h3>Last 12 months</h3>
      <StackedBarChart data={trend} />
    </section>

    <section className={styles.byActivity} aria-label="By activity">
      <h3>Where this month&rsquo;s emissions come from</h3>
      <ul>
        {rows.map(r => <li key={r.type.id} data-na={r.na ? true : undefined}>
          <SourceImage kind={r.type.id} size={36} muted={Boolean(r.na)} />
          <span className={styles.actName}><b>{r.type.label}</b><small>{r.na ?? `${r.done} of ${r.list.length} in · ${r.list.map(s => s.name).join(", ")}`}</small></span>
          {r.na ? <StatusBadge status="not-applicable" /> : <>
            <span className={styles.bar} aria-hidden="true"><i style={{ width: `${(r.tonnes / max) * 100}%` }} data-scope={r.type.scope} /></span>
            <span className={`${styles.actTonnes} num`}>{r.done ? `${formatAmount(r.tonnes, 2)} t` : "—"}</span>
          </>}
        </li>)}
      </ul>
      {facility.areaM2 ? <p className={styles.muted}>Intensity: {formatAmount((p.tonnes * 1000) / facility.areaM2, 2)} kgCO₂e per m² so far ({formatAmount(facility.areaM2, 0)} m²).</p> : null}
    </section>
  </div>;
}

function People({ facility }: { facility: Facility }) {
  const people = [
    ...facility.managers.map(name => ({ name, role: "Manager", note: "Follows progress, view only" })),
    ...facility.engineers.map(name => ({ name, role: "Engineer", note: "Submits this facility's data" })),
  ];
  return <section className={styles.people} aria-label="People">
    {people.length ? <ul>
      {people.map(p => <li key={`${p.role}-${p.name}`}>
        <Avatar name={p.name.replace(/ \(invited\)$/, "")} size="sm" />
        <span><b>{p.name.replace(/ \(invited\)$/, "")}</b><small>{p.role} · {p.note}</small></span>
        {/invited/.test(p.name) ? <StatusBadge status="invited" /> : <StatusBadge status="active" />}
      </li>)}
    </ul> : null}
    {!facility.engineers.length ? <p className={styles.warnLine}>No Engineer is assigned, so the Org Admin enters this facility&rsquo;s data.</p> : null}
    <p className={styles.muted}>Assigning Managers and Engineers is done by the Org Admin in Settings → People.</p>
  </section>;
}
