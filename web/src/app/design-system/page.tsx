"use client";

/*
 * SA Nest design system · live reference. Every example is a real component from @/components/ui,
 * every colour is read from src/design-system/tokens.css. No sign-in needed.
 */
import Image from "next/image";
import Link from "next/link";
import { ComponentsDisplay } from "./components-display";
import { ComponentsInputs } from "./components-inputs";
import { ComponentsScope } from "./components-scope";
import { Foundations } from "./foundations";
import { Patterns } from "./patterns";
import styles from "./ds.module.css";

const NAV = [
  { group: "Foundations", items: [["principles", "Principles"], ["colour", "Colour"], ["typography", "Typography"], ["spacing", "Spacing"], ["radius", "Radius"], ["elevation", "Elevation"], ["glass", "Glass"], ["icons", "Icons"], ["motion", "Motion"]] },
  { group: "Components", items: [["buttons", "Buttons"], ["status", "Status and scope"], ["forms", "Form fields"], ["selection", "Selection"], ["navigation", "Navigation"], ["data", "Data display"], ["charts", "Charts"], ["progress", "Progress and limits"], ["feedback", "Feedback"], ["overlays", "Overlays"], ["layout", "Layout"], ["scope-blocks", "Scope 1 and 2 blocks"]] },
  { group: "Patterns", items: [["missing", "Missing is not zero"], ["numbers", "Numbers and units"], ["blocked", "Blocked, not broken"], ["writing", "Writing"]] },
];

export default function DesignSystemPage() {
  return <div className={styles.page}>
    <header className={`${styles.top} on-dark`}>
      <div className={styles.topInner}>
        <Link href="/" className={styles.brand}><Image src="/images/sa-nest-symbol.png" alt="" width={26} height={26} />SA Nest</Link>
        <span className={styles.topDivider} aria-hidden="true" />
        <span className={styles.topTitle}>Design system</span>
        <span className={styles.version}>v1 · on Arc</span>
        <span className={styles.topSpacer} />
        <Link href="/" className={styles.topLink}>Open the app</Link>
      </div>
    </header>

    <div className={styles.layout}>
      <nav className={styles.sideNav} aria-label="Design system">
        {NAV.map(g => <div key={g.group} className={styles.navGroup}>
          <span className={styles.navGroupTitle}>{g.group}</span>
          {g.items.map(([id, label]) => <a key={id} href={`#${id}`} className={styles.navLink}>{label}</a>)}
        </div>)}
      </nav>

      <main className={styles.content}>
        <div className={styles.intro}>
          <h1>SA Nest design system</h1>
          <p>The tokens, components and patterns for the SA Nest app. Built on the Arc library and themed with SA Nest&rsquo;s brand: purple leads, green means complete, and numbers come first.</p>
          <div className={styles.introFacts}>
            <div><b>Import</b><code>{`import { Button } from "@/components/ui"`}</code></div>
            <div><b>Tokens</b><code>src/design-system/tokens.css</code></div>
            <div><b>Components</b><code>src/components/ui</code> (SA Nest) on <code>src/components/arc</code> (Arc)</div>
          </div>
        </div>
        <Foundations />
        <ComponentsInputs />
        <ComponentsDisplay />
        <ComponentsScope />
        <Patterns />
      </main>
    </div>
  </div>;
}
