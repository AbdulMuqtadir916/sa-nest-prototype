/*
 * SA Nest panel: a flat card with a header row (title, optional controls). Built on Arc tokens.
 * Arc's own Card is a preview tile (title, description, footer action, quick look), not a dashboard panel.
 */
import styles from "./panel.module.css";

export function Panel({ title, actions, children, className }: { title: string; actions?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return <section className={[styles.panel, className].filter(Boolean).join(" ")} aria-label={title}>
    <header className={styles.head}><h2 className={styles.title}>{title}</h2>{actions ? <div className={styles.actions}>{actions}</div> : null}</header>
    {children}
  </section>;
}
