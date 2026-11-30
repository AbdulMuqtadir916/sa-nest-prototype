"use client";

/*
 * Data collection for one facility (the Engineer's default tab; reused on the facility page later).
 *   Facility card     name, type, location, area, people, month, progress
 *   Scope switch      Scope 1 / 2 / 3, each with what's still missing
 *   Scope view        to add, data already added, Import and Add
 *   Full-view modals  Add (facility → what → how much → saved) and Import (template → upload → review)
 * Missing is not zero: "Nothing used" records an explicit 0.
 */
import { useState } from "react";
import { Badge, SegmentedControl } from "@/components/ui";
import { ReadOnlyNotice } from "@/components/ui";
import { can } from "@/lib/roles";
import { usePeriods } from "@/lib/periods";
import { periodFor, progressOf, useSources } from "@/lib/sources";
import type { Facility, Scope, User } from "@/types/domain";
import { AddDataFlow, type AddDataStart } from "./add-data-flow";
import { FacilityContext } from "./facility-context";
import { ImportFlow } from "./import-flow";
import { ScopeView } from "./scope-view";
import styles from "./add-data.module.css";

export function DataCollection({ facility, facilities, month, canAdd: allowed, user, showContext = true }: {
  facility: Facility;
  /** Every facility this person may add data for (the add flow can switch between them). */
  facilities: Facility[];
  month: string;
  /** Whether this person may add data here (lib/roles.ts can(user, "data.add", facility.id)). */
  canAdd: boolean;
  user: User;
  /** Off on the facility page, which shows the facility card once above its tabs. */
  showContext?: boolean;
}) {
  usePeriods(); // re-render when a month is closed or reopened
  const period = periodFor(month);
  // A closed month is read-only for everyone until the Org Admin reopens it (PRODUCT.md §5).
  const canAdd = allowed && !period.closed;
  // Data is entered month by month: "FY 2026 (year to date)" and other ranges show the open month.
  const isMonth = period.label === month;
  const monthLabel = period.label;
  const sources = useSources(facility.id, period.id);
  const [scope, setScope] = useState<Scope>(1);
  const [adding, setAdding] = useState<{ start: AddDataStart; key: number } | null>(null);
  const [importing, setImporting] = useState<number | null>(null);
  const progress = progressOf(sources);
  const missingIn = (sc: Scope) => progress.missing.filter(s => s.scope === sc).length;
  const segment = (sc: Scope) => {
    const n = missingIn(sc);
    const total = sources.filter(s => s.scope === sc && !s.notApplicable).length;
    return { value: String(sc), label: `Scope ${sc}`, accessory: total ? <Badge size="sm" tone={n ? "warning" : "success"}>{n ? `${n} missing` : "Complete"}</Badge> : undefined };
  };

  return <div className={styles.collect}>
    {showContext ? <FacilityContext facility={facility} month={monthLabel} progress={progress} /> : null}
    {period.closed ? <ReadOnlyNotice reason="period-closed">{monthLabel} is closed, so its data is read-only. Only an Org Admin can reopen it, with a reason.</ReadOnlyNotice> : null}
    {!isMonth ? <ReadOnlyNotice reason="view-only">Data is entered month by month, so this shows {monthLabel}. Totals for {month} are on Overview and Emissions.</ReadOnlyNotice> : null}

    {/* The scope switch sits inside the scope card, so the switch and what it controls read as one block. */}
    <ScopeView facility={facility} scope={scope} month={monthLabel} canAdd={canAdd} canAddAsset={canAdd && can(user, "asset.add", facility.id)}
      switcher={<SegmentedControl label="Scope" value={String(scope)} onValueChange={v => setScope(Number(v) as Scope)} options={[segment(1), segment(2), segment(3)]} />}
      onAdd={sourceId => setAdding({ start: { facilityId: facility.id, sourceId }, key: Date.now() })}
      onImport={() => setImporting(Date.now())} />

    {adding ? <AddDataFlow key={adding.key} open onOpenChange={o => { if (!o) setAdding(null); }} facilities={facilities} month={monthLabel} start={adding.start} scope={scope} user={user} /> : null}
    {importing ? <ImportFlow key={importing} open onOpenChange={o => { if (!o) setImporting(null); }} facility={facility} scope={scope} month={monthLabel} user={user} /> : null}
  </div>;
}
