"use client";

/* Building blocks for the /design-system page: one consistent frame for every section and example. */
import { useEffect, useRef } from "react";
import { Check, X } from "lucide-react";
import styles from "./ds.module.css";

export function DocSection({ id, title, lead, children }: { id: string; title: string; lead?: string; children: React.ReactNode }) {
  return <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
    <h2 id={`${id}-title`} className={styles.sectionTitle}>{title}</h2>
    {lead ? <p className={styles.lead}>{lead}</p> : null}
    <div className={styles.sectionBody}>{children}</div>
  </section>;
}

export function GroupTitle({ children }: { children: React.ReactNode }) {
  return <h3 className={styles.groupTitle}>{children}</h3>;
}

/** One component example: name, where it comes from, a live preview, and guidance. */
export function Demo({ name, source, importName, children, notes, wide = false, canvas = "plain" }: {
  name: string;
  source: "arc" | "sa-nest" | "arc+";
  importName?: string;
  children: React.ReactNode;
  notes?: { do?: string[]; dont?: string[] };
  wide?: boolean;
  canvas?: "plain" | "muted" | "dark";
}) {
  const sourceLabel = source === "arc" ? "Arc" : source === "sa-nest" ? "SA Nest" : "Arc + SA Nest edit";
  return <article className={styles.demo} data-wide={wide || undefined}>
    <header className={styles.demoHead}>
      <h4>{name}</h4>
      <span className={styles.source} data-source={source}>{sourceLabel}</span>
    </header>
    <div className={`${styles.canvas} ${canvas === "dark" ? "on-dark" : ""}`} data-canvas={canvas}>{children}</div>
    {notes ? <div className={styles.notes}>
      {notes.do?.length ? <ul className={styles.do}>{notes.do.map(n => <li key={n}><Check size={14} aria-hidden="true" />{n}</li>)}</ul> : null}
      {notes.dont?.length ? <ul className={styles.dont}>{notes.dont.map(n => <li key={n}><X size={14} aria-hidden="true" />{n}</li>)}</ul> : null}
    </div> : null}
    {importName ? <code className={styles.import}>{`import { ${importName} } from "@/components/ui";`}</code> : null}
  </article>;
}

/** Writes a CSS variable's live value into the element, so documentation always matches tokens.css. */
export function TokenValue({ token }: { token: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.textContent = getComputedStyle(document.documentElement).getPropertyValue(token).trim().toUpperCase();
  }, [token]);
  return <span ref={ref} className={styles.tokenValue} />;
}

export function Swatch({ token, label, note, big = false }: { token: string; label?: string; note?: string; big?: boolean }) {
  return <div className={styles.swatch} data-big={big || undefined}>
    <span className={styles.chip} style={{ background: `var(${token})` }} />
    <span className={styles.swatchText}>
      {label ? <b>{label}</b> : null}
      <code>{token}</code>
      <TokenValue token={token} />
      {note ? <small>{note}</small> : null}
    </span>
  </div>;
}

export function Row({ children, wrap = true }: { children: React.ReactNode; wrap?: boolean }) {
  return <div className={styles.row} data-wrap={wrap || undefined}>{children}</div>;
}

export function Caption({ children }: { children: React.ReactNode }) {
  return <p className={styles.caption}>{children}</p>;
}
