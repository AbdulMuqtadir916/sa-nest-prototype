"use client";

/* Pieces several role screens share. Data always comes in through props (from @/mock or lib/analytics). */
import { AlertTriangle, ArrowUpRight, BarChart3, Download, Mail, UserPlus } from "lucide-react";
import type { ActionItem, ActionTarget } from "@/types/domain";
import type { FacilityStats } from "@/lib/analytics";
import styles from "./homes.module.css";
import { Button, Progress } from "@/components/ui";

const ACTION_ICON = { alert: AlertTriangle, user: UserPlus, mail: Mail, plan: BarChart3 };

export function OpenButton({ label, onClick }: { label: string; onClick?: () => void }) {
  return <Button variant="secondary" size="sm" aria-label={label} className={styles.open} onClick={onClick}><ArrowUpRight size={14} /></Button>;
}

/** A list of things that need someone's attention, each with one action. */
export function ActionList({ items, onNavigate }: { items: ActionItem[]; onNavigate?: (target: ActionTarget) => void }) {
  return <ul className={styles.todos}>
    {items.map(item => {
      const Icon = ACTION_ICON[item.icon];
      return <li key={item.title} className={styles.todo}>
        <span className={styles.todoIcon} data-tone={item.tone}><Icon size={15} aria-hidden="true" /></span>
        <div className={styles.todoText}>{item.title}<small>{item.detail}</small></div>
        <Button variant={item.primary ? "primary" : "secondary"} size="sm" onClick={item.target && onNavigate ? () => onNavigate(item.target!) : undefined}>{item.action}</Button>
      </li>;
    })}
  </ul>;
}

/** Facilities with this period's submission progress (live). Missing data is hatched. */
export function FacilityProgressList({ items }: { items: FacilityStats[] }) {
  return <ul className={styles.facilityList}>
    {items.map(({ facility: f, done, total, estimated }) => <li key={f.id} className={styles.facility}>
      <div className={styles.facilityText}><b>{f.name}</b><small>{f.detail}{estimated ? ` · ${estimated} estimated` : ""}</small></div>
      <Progress value={done} max={total || 1} aria-label={`${f.name} coverage`} data-remainder="hatch" className={styles.facilityBar} />
      <span className={`${styles.count} num`}>{total ? `${done} of ${total}` : "Nothing set up"}</span>
    </li>)}
  </ul>;
}

/** Scope 1 / Scope 2 split bar, from the design system. */
export { ScopeSplit } from "@/components/ui";

export function DownloadButton({ label }: { label: string }) {
  return <Button variant="secondary" size="sm" aria-label={label}><Download size={14} />PDF</Button>;
}
