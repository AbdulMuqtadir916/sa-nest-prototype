/* ScopeSplit: the share of Scope 1 and Scope 2 in one bar, with an accessible text equivalent. */
import styles from "./ui.module.css";

export function ScopeSplit({ scope1, scope2 }: { scope1: number; scope2: number }) {
  const total = scope1 + scope2 || 1;
  const p1 = Math.round((scope1 / total) * 100);
  return <div className={styles.split} role="img" aria-label={`Scope 1 ${p1}%, Scope 2 ${100 - p1}%`}>
    <span style={{ width: `${p1}%`, background: "var(--sn-scope-1)" }} />
    <span style={{ width: `${100 - p1}%`, background: "var(--sn-scope-2)" }} />
  </div>;
}
