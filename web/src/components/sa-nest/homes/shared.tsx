"use client";

/* Pieces several role screens share. Data always comes in through props (from @/mock). */
import { AlertTriangle, ArrowUpRight, BarChart3, Download, Mail, UserPlus } from "lucide-react";
import type { ActionItem, Facility } from "@/types/domain";
import styles from "./homes.module.css";
import { Button, Progress } from "@/components/ui";

const ACTION_ICON = { alert: AlertTriangle, user: UserPlus, mail: Mail, plan: BarChart3 };

export function OpenButton({ label }: { label: string }) {
  return <Button variant="secondary" size="sm" aria-label={label} className={styles.open}><ArrowUpRight size={14} /></Button>;
}

/** A list of things that need someone's attention, each with one action. */
export function ActionList({ items }: { items: ActionItem[] }) {
  return <ul className={styles.todos}>
    {items.map(item => {
      const Icon = ACTION_ICON[item.icon];
      return <li key={item.title} className={styles.todo}>
        <span className={styles.todoIcon} data-tone={item.tone}><Icon size={15} aria-hidden="true" /></span>
        <div className={styles.todoText}>{item.title}<small>{item.detail}</small></div>
        <Button variant={item.primary ? "primary" : "secondary"} size="sm">{item.action}</Button>
      </li>;
    })}
  </ul>;
}

/** Facilities with this period's submission progress. Missing data is hatched. */
export function FacilityProgressList({ items }: { items: Facility[] }) {
  return <ul className={styles.facilityList}>
    {items.map(f => <li key={f.id} className={styles.facility}>
      <div className={styles.facilityText}><b>{f.name}</b><small>{f.detail}</small></div>
      <Progress value={f.submitted} max={f.total} aria-label={`${f.name} coverage`} data-remainder="hatch" className={styles.facilityBar} />
      <span className={`${styles.count} num`}>{f.submitted} of {f.total}</span>
    </li>)}
  </ul>;
}

/** Scope 1 / Scope 2 split bar, from the design system. */
export { ScopeSplit } from "@/components/ui";

export function DownloadButton({ label }: { label: string }) {
  return <Button variant="secondary" size="sm" aria-label={label}><Download size={14} />PDF</Button>;
}
