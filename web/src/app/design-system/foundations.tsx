"use client";

/* Foundations: principles and every token in src/design-system/tokens.css, shown live. */
import Image from "next/image";
import { BarChart3, Bell, Building2, Check, CircleDashed, ClipboardList, Download, FileText, Lock, Search, Settings, Upload } from "lucide-react";
import { elevations, paletteScales, radii, roleTokens, semanticColors, spacing, typeScale } from "@/design-system/catalog";
import { Caption, DocSection, GroupTitle, Swatch, TokenValue } from "./doc-ui";
import styles from "./ds.module.css";

const PRINCIPLES = [
  { title: "Numbers are the hero", body: "Big, tabular, always with a unit and a period. A total that isn't complete says so next to it." },
  { title: "Missing is not zero", body: "Missing data reads \"Missing\" and is hatched. An explicit zero is a separate, deliberate entry." },
  { title: "Quiet colour, loud meaning", body: "Neutral surfaces and one purple accent. Green, amber and red only ever mean something." },
  { title: "Never a dead end", body: "Blocked actions explain why before the click and offer the next step." },
  { title: "Flat until it floats", body: "Cards sit flat on a hairline. Shadows and glass are for things that float above the page." },
  { title: "Arc first", body: "Use the Arc component when one exists, themed by tokens. Build an SA Nest component only for what Arc can't do." },
];

export function Foundations() {
  return <>
    <DocSection id="principles" title="Principles" lead="Six rules every SA Nest screen follows. When in doubt, these decide.">
      <div className={styles.principles}>
        {PRINCIPLES.map((p, i) => <div key={p.title} className={styles.principle}><span className={`${styles.principleNo} num`}>{i + 1}</span><h3>{p.title}</h3><p>{p.body}</p></div>)}
      </div>
    </DocSection>

    <DocSection id="colour" title="Colour" lead="Three layers: the palette (raw brand colours), semantic tokens (what a colour means), and Arc roles (what components read). Components never use the palette directly.">
      <GroupTitle>Palette</GroupTitle>
      {paletteScales.map(scale => <div key={scale.name} className={styles.scale}>
        <div className={styles.scaleHead}><b>{scale.name}</b><span>{scale.use}</span></div>
        <div className={styles.scaleRow}>
          {scale.steps.map(step => {
            const token = `--sn-${scale.name.toLowerCase()}-${step}`;
            return <div key={step} className={styles.step}>
              <span className={styles.stepChip} style={{ background: `var(${token})` }} />
              <b className="num">{step}</b>
              <TokenValue token={token} />
            </div>;
          })}
        </div>
      </div>)}

      <GroupTitle>Semantic: scopes and status</GroupTitle>
      <div className={styles.swatchGrid}>{semanticColors.map(c => <Swatch key={c.token} token={c.token} label={c.label} note={c.note} />)}</div>
      <Caption>Status colours always come with a label or an icon. Never rely on colour alone.</Caption>

      <GroupTitle>Roles (what Arc components read)</GroupTitle>
      <div className={styles.swatchGrid}>{roleTokens.map(c => <Swatch key={c.token} token={c.token} note={c.use} />)}</div>
    </DocSection>

    <DocSection id="typography" title="Typography" lead="IBM Plex Sans for everything (Plex Sans Arabic when Arabic arrives). Sentence case. Two weights in UI: 400 and 500; 600 for the logo only.">
      <div className={styles.typeList}>
        {typeScale.map(t => <div key={t.token} className={styles.typeRow}>
          <div className={styles.typeMeta}><code>{t.token}</code><span>{t.size} · {t.use}</span></div>
          <div className={styles.typeSample} style={{ fontSize: `var(${t.token})`, fontWeight: t.weight ?? 400 }}>{t.sample}</div>
        </div>)}
      </div>
      <Caption>Numbers use tabular figures (the <code>num</code> class) so columns line up. Units sit beside the number, smaller and muted: 1,286.4 tCO₂e.</Caption>
    </DocSection>

    <DocSection id="spacing" title="Spacing" lead="A 4px base. Gaps between cards are 12px, card padding 16 to 18px, page gutter 24px (12px on phones).">
      <div className={styles.spaceList}>
        {spacing.map(s => <div key={s} className={styles.spaceRow}><code>--sn-space-{s}</code><span className={styles.spaceBar} style={{ width: `var(--sn-space-${s})` }} /><TokenValue token={`--sn-space-${s}`} /></div>)}
      </div>
    </DocSection>

    <DocSection id="radius" title="Radius" lead="One tight scale. Nested corners stay concentric: inner radius = outer radius − padding. Only avatars and status dots are round.">
      <div className={styles.radiusGrid}>
        {radii.map(r => <div key={r.token} className={styles.radiusItem}><span className={styles.radiusBox} style={{ borderRadius: `var(${r.token})` }} /><b>{r.value}</b><code>{r.token}</code><small>{r.use}</small></div>)}
      </div>
    </DocSection>

    <DocSection id="elevation" title="Elevation" lead="Cards are flat at rest. Never combine a border with a big blurred shadow on something that doesn't float.">
      <div className={styles.elevationGrid}>
        {elevations.map(e => <div key={e.token} className={styles.elevationItem} style={{ boxShadow: `var(${e.token})` }}><b>{e.name}</b><code>{e.token}</code><small>{e.use}</small></div>)}
      </div>
    </DocSection>

    <DocSection id="glass" title="Glass" lead="Frosted glass is for things that float over the banner or scrolling content: the navigation once scrolled, the sticky tab bar, menus. Data cards stay solid.">
      <div className={styles.glassDemo}>
        <Image src="/images/sustainable-district-v2.webp" alt="" fill sizes="900px" className={styles.glassImage} />
        <div className={styles.glassDark}><span>Navigation, scrolled</span><code>--sn-glass-dark</code></div>
        <div className={styles.glassLight}><span>Sticky tab bar</span><code>--sn-glass-light</code></div>
      </div>
      <Caption>Fallbacks: without backdrop blur, or with reduced transparency switched on, glass becomes a solid surface.</Caption>
    </DocSection>

    <DocSection id="icons" title="Icons" lead="Lucide, outline, 1.75–2px stroke. 15–18px inside controls, 14px inside small buttons. An icon-only button always has a label (IconButton enforces it).">
      <div className={styles.iconGrid}>
        {[["Home", Building2], ["Emissions", BarChart3], ["Data collection", ClipboardList], ["Reports", FileText], ["Search", Search], ["Notifications", Bell], ["Settings", Settings], ["Import", Upload], ["Download", Download], ["Submitted", Check], ["Missing", CircleDashed], ["Locked", Lock]].map(([label, Icon]) => {
          const I = Icon as typeof Search;
          return <div key={label as string} className={styles.iconItem}><I size={18} aria-hidden="true" /><span>{label as string}</span></div>;
        })}
      </div>
    </DocSection>

    <DocSection id="motion" title="Motion" lead="Quiet and explanatory: motion shows that something changed, never decorates. Arc's motion tokens handle springs; everything respects reduced motion.">
      <div className={styles.motionList}>
        {[["--duration-fast", "Hover, colour changes"], ["--duration-standard", "Tabs, toggles, the sticky bar"], ["--duration-considered", "Panels, drawers"], ["--duration-spring", "Underline glide, number roll"]].map(([token, use]) => <div key={token} className={styles.motionRow}><code>{token}</code><TokenValue token={token} /><span>{use}</span></div>)}
      </div>
    </DocSection>
  </>;
}
