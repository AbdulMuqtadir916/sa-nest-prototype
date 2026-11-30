/* ScopeSplit: the share of each scope in one bar, with an accessible text equivalent. */
import styles from "./ui.module.css";

export function ScopeSplit({ scope1, scope2, scope3 = 0 }: { scope1: number; scope2: number; scope3?: number }) {
  const total = scope1 + scope2 + scope3 || 1;
  const p1 = Math.round((scope1 / total) * 100);
  const p3 = Math.round((scope3 / total) * 100);
  const p2 = 100 - p1 - p3;
  return <div className={styles.split} role="img" aria-label={`Scope 1 ${p1}%, Scope 2 ${p2}%${scope3 ? `, Scope 3 ${p3}%` : ""}`}>
    <span style={{ width: `${p1}%`, background: "var(--sn-scope-1)" }} />
    <span style={{ width: `${p2}%`, background: "var(--sn-scope-2)" }} />
    {scope3 ? <span style={{ width: `${p3}%`, background: "var(--sn-scope-3)" }} /> : null}
  </div>;
}
