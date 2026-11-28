"use client";

/*
 * FacilityContext: which facility, where it is, who is responsible, which month, and how far along.
 * "full" heads the Data collection screen; "strip" sits at the top of every add-data step so the
 * facility is never in doubt.
 */
import { Building2, CalendarDays, MapPin, Ruler } from "lucide-react";
import { AvatarGroup, CompletenessMeter, EmissionValue, StatusBadge } from "@/components/ui";
import { dueDate } from "@/mock";
import type { Facility } from "@/types/domain";
import styles from "./add-data.module.css";

export interface FacilityProgress { done: number; total: number; tonnes: number }

export const locationOf = (f: Facility) => [f.address, f.city, f.country].filter(Boolean).join(", ");

export function FacilityContext({ facility, month, progress, variant = "full", action, onChange }: {
  facility: Facility;
  month: string;
  progress: FacilityProgress;
  variant?: "full" | "strip" | "panel";
  /** Primary action in the full card (e.g. Add data). */
  action?: React.ReactNode;
  /** Strip only: lets people change facility. */
  onChange?: () => void;
}) {
  if (variant === "panel") return <section className={styles.panelCard} aria-label={`${facility.name}, ${month}`}>
    <div className={styles.panelHead}>
      <span className={styles.stripIcon}><Building2 size={16} aria-hidden="true" /></span>
      <div><b>{facility.name}</b><span className={styles.typeTag}>{facility.type}</span></div>
      {onChange ? <button type="button" className={styles.link} onClick={onChange}>Change</button> : null}
    </div>
    <ul className={styles.panelFacts}>
      <li><MapPin size={14} aria-hidden="true" />{locationOf(facility)}</li>
      {facility.areaM2 ? <li><Ruler size={14} aria-hidden="true" />{facility.areaM2.toLocaleString("en-US")} m²</li> : null}
      <li><CalendarDays size={14} aria-hidden="true" />{month} · due {dueDate}</li>
    </ul>
    {facility.managers.length || facility.engineers.length ? <div className={styles.panelPeople}>
      {facility.managers.length ? <span><small>Managers</small>{facility.managers.join(", ")}</span> : null}
      {facility.engineers.length ? <span><small>Engineers</small>{facility.engineers.join(", ")}</span> : null}
    </div> : null}
    <CompletenessMeter submitted={progress.done} total={progress.total} label={`${facility.name} sources submitted`} />
  </section>;

  if (variant === "strip") return <div className={styles.strip}>
    <span className={styles.stripIcon}><Building2 size={16} aria-hidden="true" /></span>
    <div className={styles.stripText}>
      <b>{facility.name}</b>
      <span><MapPin size={12} aria-hidden="true" />{locationOf(facility)} · {month}</span>
    </div>
    {onChange ? <button type="button" className={styles.link} onClick={onChange}>Change</button> : null}
  </div>;

  return <section className={styles.context} aria-label={`${facility.name}, ${month}`}>
    <div className={styles.contextMain}>
      <div className={styles.contextTitle}><h2>{facility.name}</h2><span className={styles.typeTag}>{facility.type}</span></div>
      <ul className={styles.facts}>
        <li><MapPin size={14} aria-hidden="true" />{locationOf(facility)}</li>
        {facility.areaM2 ? <li><Ruler size={14} aria-hidden="true" />{facility.areaM2.toLocaleString("en-US")} m²</li> : null}
        <li><CalendarDays size={14} aria-hidden="true" />{month} · due {dueDate}</li>
      </ul>
      <div className={styles.people}>
        {facility.managers.length ? <span className={styles.peopleGroup}><small>Managers</small><AvatarGroup size="sm" members={facility.managers.map(name => ({ name }))} max={3} label="Managers" /><em>{facility.managers.join(", ")}</em></span> : null}
        {facility.engineers.length ? <span className={styles.peopleGroup}><small>Engineers</small><AvatarGroup size="sm" members={facility.engineers.map(name => ({ name }))} max={3} label="Engineers" /><em>{facility.engineers.join(", ")}</em></span> : null}
      </div>
    </div>
    <div className={styles.contextSide}>
      <div className={styles.sideRow}><span>{month}</span><StatusBadge status="open" /></div>
      <CompletenessMeter submitted={progress.done} total={progress.total} label={`${facility.name} sources submitted`} />
      <EmissionValue value={Math.round(progress.tonnes * 10) / 10} size="md" basis={`So far, from ${progress.done} of ${progress.total} sources`} />
      {action}
    </div>
  </section>;
}
