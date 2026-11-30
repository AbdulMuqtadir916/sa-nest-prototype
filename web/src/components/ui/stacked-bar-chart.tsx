"use client";

/*
 * Stacked monthly bars by scope (1, 2 and, when there is any, 3). SA Nest component: Arc's Bar chart is single-series
 * with no colour control. Uses Arc tokens (--scope-1/2/3, radius, motion). An incomplete month is outlined and faded,
 * never shown as a drop.
 */
import { motion, useReducedMotion } from "motion/react";
import { motionTokens } from "@/components/arc/lib/motion-tokens";
import styles from "./stacked-bar-chart.module.css";

export interface StackedBar { month: string; scope1: number; scope2: number; scope3?: number; incomplete?: boolean }

const totalOf = (d: StackedBar) => d.scope1 + d.scope2 + (d.scope3 ?? 0);

export function StackedBarChart({ data, unit = "tCO₂e", height = 168 }: { data: StackedBar[]; unit?: string; height?: number }) {
  const reduced = useReducedMotion();
  const max = Math.max(...data.map(totalOf)) * 1.12;
  const plot = height - 26;
  const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 1 });
  const has3 = data.some(d => (d.scope3 ?? 0) > 0);
  return <figure className={styles.figure}>
    <div className={styles.chart} style={{ height }} aria-hidden="true">
      {data.map((d, i) => {
        const total = totalOf(d);
        return <div key={d.month} className={styles.col} data-incomplete={d.incomplete || undefined} title={`${d.month}: ${fmt(total)} ${unit}${d.incomplete ? " (incomplete)" : ""}`}>
          <motion.div className={styles.stack} style={{ height: (total / max) * plot }} initial={reduced ? false : { scaleY: 0 }} animate={{ scaleY: 1 }} transition={reduced ? { duration: 0 } : { ...motionTokens.spring.smooth, delay: i * .025 }}>
            {has3 ? <span className={styles.s3} style={{ flexGrow: d.scope3 ?? 0 }} /> : null}
            <span className={styles.s2} style={{ flexGrow: d.scope2 }} />
            <span className={styles.s1} style={{ flexGrow: d.scope1 }} />
          </motion.div>
          <span className={styles.label}>{d.month}</span>
        </div>;
      })}
    </div>
    <figcaption className={styles.legend}>
      <span><i className={styles.key} style={{ background: "var(--scope-1)" }} />Scope 1</span>
      <span><i className={styles.key} style={{ background: "var(--scope-2)" }} />Scope 2</span>
      {has3 ? <span><i className={styles.key} style={{ background: "var(--scope-3)" }} />Scope 3</span> : null}
      <span><i className={`${styles.key} ${styles.keyIncomplete}`} />Incomplete month</span>
    </figcaption>
    <table className={styles.srOnly}>
      <caption>Monthly emissions by scope, {unit}</caption>
      <thead><tr><th>Month</th><th>Scope 1</th><th>Scope 2</th>{has3 ? <th>Scope 3</th> : null}<th>Total</th></tr></thead>
      <tbody>{data.map(d => <tr key={d.month}><td>{d.month}{d.incomplete ? " (incomplete)" : ""}</td><td>{fmt(d.scope1)}</td><td>{fmt(d.scope2)}</td>{has3 ? <td>{fmt(d.scope3 ?? 0)}</td> : null}<td>{fmt(totalOf(d))}</td></tr>)}</tbody>
    </table>
  </figure>;
}
