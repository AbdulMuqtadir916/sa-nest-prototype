"use client";

/*
 * CompletenessMeter: how much of the expected data is in. Green for submitted, hatched for missing.
 * Built on Arc Progress (with the SA Nest hatch edit).
 */
import { Progress } from "@/components/arc/progress/progress";
import styles from "./ui.module.css";

export function CompletenessMeter({ submitted, total, label, showCount = true }: { submitted: number; total: number; label: string; showCount?: boolean }) {
  return <div className={styles.meter}>
    <Progress value={submitted} max={total || 1} aria-label={label} data-remainder="hatch" className={styles.meterBar} />
    {showCount ? <span className={`${styles.meterCount} num`}>{submitted} of {total}</span> : null}
  </div>;
}
