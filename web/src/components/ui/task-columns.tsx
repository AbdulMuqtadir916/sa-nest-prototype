/*
 * TaskColumns: the month's to-do for one activity or scope, stacked: "Needs data" first, then "Done", with counts.
 * Stacked (not side by side) so the eye reads the to-do first and finished items don't compete with it.
 * Each item is recognisable by its picture and ID, and carries one action (Add, Edit) for people who can act.
 * Missing is not zero: needs-data items show last month as a guide, never a 0.
 */
import { Check, CircleDashed } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { PictureTile } from "./picture-tile";
import styles from "./assets.module.css";

export interface TaskItem {
  id: string;
  name: string;
  code?: string;
  /** One short line: "Last month 450 L" (needs data) or "500 L · 1.34 tCO₂e" (done). */
  detail?: string;
  src?: string;
  icon?: React.ReactNode;
  /** Extra badges after the detail, e.g. Estimated or Revised. */
  badges?: React.ReactNode;
}

export function TaskColumns({ needsData, done, onAdd, onEdit, needsTitle = "Needs data", doneTitle = "Done", allDoneMessage = "Nothing left to add.", emptyDoneMessage = "Nothing added yet." }: {
  needsData: TaskItem[];
  done: TaskItem[];
  /** Leave out for read-only roles: items show without buttons. */
  onAdd?: (id: string) => void;
  onEdit?: (id: string) => void;
  needsTitle?: string;
  doneTitle?: string;
  allDoneMessage?: string;
  emptyDoneMessage?: string;
}) {
  const column = (kind: "needs" | "done", title: string, items: TaskItem[], empty: string, action?: (id: string) => void) =>
    <section className={styles.taskColumn} data-kind={kind} aria-label={`${title}: ${items.length}`}>
      <header className={styles.taskHead}>
        {kind === "needs" ? <CircleDashed size={15} aria-hidden="true" /> : <Check size={15} aria-hidden="true" />}
        <h4>{title}</h4>
        <span className={`${styles.taskCount} num`}>{items.length}</span>
      </header>
      {items.length ? <ul className={styles.taskList}>
        {items.map(t => <li key={t.id} className={styles.task}>
          <PictureTile src={t.src} icon={t.icon} size={44} />
          <span className={styles.taskBody}>
            <span className={styles.taskName}><b>{t.name}</b>{t.code ? <small>{t.code}</small> : null}</span>
            {t.detail || t.badges ? <span className={styles.taskDetail}>{t.detail}{t.badges}</span> : null}
          </span>
          {action ? <Button variant={kind === "needs" ? "primary" : "ghost"} size="sm" onClick={() => action(t.id)} aria-label={`${kind === "needs" ? "Add data for" : "Edit"} ${t.name}`}>{kind === "needs" ? "Add" : "Edit"}</Button> : null}
        </li>)}
      </ul> : <p className={styles.taskEmpty}>{empty}</p>}
    </section>;

  return <div className={styles.taskColumns}>
    {column("needs", needsTitle, needsData, allDoneMessage, onAdd)}
    {column("done", doneTitle, done, emptyDoneMessage, onEdit)}
  </div>;
}
