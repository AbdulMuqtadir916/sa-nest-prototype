/*
 * ScopeTag: labels data as Scope 1 or Scope 2 in the scope's own colour (DESIGN.md §4).
 * `plain` adds the plain-language meaning, for headings and first mentions.
 */
import styles from "./ui.module.css";

const PLAIN = { 1: "Fuel and refrigerants you use directly", 2: "Energy you buy", 3: "Your value chain" } as const;

export function ScopeTag({ scope, plain = false, market = false }: { scope: 1 | 2 | 3; plain?: boolean; /** Scope 2 market-based figure. */ market?: boolean }) {
  return <span className={styles.scopeTag} data-scope={scope} data-market={market || undefined}>
    <i aria-hidden="true" />Scope {scope}{market ? " · market-based" : ""}{plain ? <span className={styles.scopePlain}> · {PLAIN[scope]}</span> : null}
  </span>;
}
