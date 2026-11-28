"use client";

/*
 * LimitMeter: plan usage at the point of action (DESIGN.md §7). Shows used of limit, warns near the limit,
 * and at the limit offers the next step instead of a dead end. Built on Arc UsageMeter + Button.
 */
import { Button } from "@/components/arc/button/button";
import { UsageMeter } from "@/components/arc/usage-meter/usage-meter";
import styles from "./ui.module.css";

export function LimitMeter({ label, used, limit, onRequestMore }: { label: string; used: number; limit: number; onRequestMore?: () => void }) {
  const atLimit = used >= limit;
  return <div className={styles.limit}>
    <UsageMeter label={label} segments={[{ id: "used", label: "In use", value: used }]} limit={limit} decimals={0} freeLabel="Available" overLabel="Over limit" warnAt={.8} />
    {atLimit ? <div className={styles.limitFoot}>
      <span>Limit reached. Adding more is paused; nothing is removed.</span>
      <Button variant="secondary" size="sm" onClick={onRequestMore}>Request more</Button>
    </div> : null}
  </div>;
}
