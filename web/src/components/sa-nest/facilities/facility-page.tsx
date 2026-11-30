"use client";

/*
 * Facility page (IA.md §3, specs/facility-page.md): the facility card once, then
 *   Overview         this month's emissions by scope and activity, completeness, estimates
 *   Data collection  the same screen Engineers use (Scope 1 / 2 / 3, needs data / done, history)
 *   Assets           the register: vehicles, equipment, meters; Org Admins add and archive
 *   People           who manages it and who submits (not for Organisation-wide)
 * Organisation-wide (the fleet) has no People tab. Only Engineers add data (Needs PO); everyone else views.
 */
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Breadcrumb, type BreadcrumbItem, EmissionValue, ReadOnlyNotice, StackedBarChart, StatusBadge, Tabs, TabsContent, TabsList, TabsTrigger, formatAmount } from "@/components/ui";
import { activityOrder, activityTypes } from "@/mock";
import { ORG_WIDE, can } from "@/lib/roles";
import { useEmissions } from "@/lib/analytics";
import { periodFor, progressOf, tonnesOf, useSources } from "@/lib/sources";
import type { Facility, User } from "@/types/domain";
import { DataCollection } from "../add-data/data-collection";
import { FacilityContext } from "../add-data/facility-context";
import { SourceImage } from "../add-data/source-card";
import { AssetsPanel } from "./assets-panel";
import { FacilityPeople } from "./facility-people";
import styles from "./facilities.module.css";

export function FacilityPage({ facility, user, period, trail, onBack }: { facility: Facility; user: User; period: string; trail?: BreadcrumbItem[]; onBack: () => void }) {
  const periodInfo = periodFor(period);
  const sources = useSources(facility.id, periodInfo.id);
  const progress = progressOf(sources);
  const canAdd = can(user, "data.add", facility.id);
  const orgWide = facility.id === ORG_WIDE;
  const [tab, setTab] = useState("overview");

  return <div className={styles.page}>
    <div className={styles.pageTop}>
      <button type="button" className={styles.back} onClick={onBack}><ArrowLeft size={15} aria-hidden="true" />{trail?.length ? trail[trail.length - 1].label : "All facilities"}</button>
      <Breadcrumb items={[...(trail?.length ? trail.map((t, i) => (i === trail.length - 1 ? { ...t, onClick: onBack } : t)) : [{ label: user.role === "manager" ? "Your facilities" : "Facilities", onClick: onBack }]), { label: facility.name }]} />
    </div>

    <FacilityContext facility={facility} month={period} progress={progress} />
    {!canAdd ? <ReadOnlyNotice reason="view-only">{orgWide ? "Only Engineers add data. You can view everything here." : `Only Engineers add data${facility.engineers.length ? ` here: ${facility.engineers.join(", ")}` : ", and none is assigned here yet"}. You can view everything at this facility.`}</ReadOnlyNotice> : null}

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
      {!orgWide ? <TabsContent value="people"><FacilityPeople facility={facility} user={user} /></TabsContent> : null}
    </Tabs>
  </div>;
}

/** This month's emissions, a 12-month trend and where it comes from. Also the Engineer's Overview tab. */
export function Overview({ facility, period, sources }: { facility: Facility; period: string; sources: ReturnType<typeof useSources> }) {
  const p = progressOf(sources);
  const trend = useEmissions([facility.id], period).series;
  const tonnes = (scope: 1 | 2 | 3) => sources.filter(s => s.scope === scope && s.current).reduce((sum, s) => sum + tonnesOf(s), 0);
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
      <div className={styles.tile}><span>Scope 3 · value chain</span><EmissionValue value={Math.round(tonnes(3) * 100) / 100} decimals={2} size="md" /></div>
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

