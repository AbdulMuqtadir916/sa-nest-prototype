"use client";

/*
 * SA Nest app shell (DESIGN.md §12, option B), configured per role (IA.md §3):
 * dark top navigation over a full-width banner, underlined tabs that lock under the navigation on scroll,
 * and a bottom tab bar on mobile. The shell holds no data: everything comes in through props.
 * Arc: DropdownMenu, Button, UserMenu, Tabs (underline variant), Badge.
 */

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Bell, Building2, ChartColumnBig, ClipboardList, FileClock, FileText, House, Inbox, LayoutGrid, LayoutDashboard, Search, Settings } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { ROLE_LABEL, type TabDef } from "@/lib/roles";
import type { User } from "@/types/domain";
import styles from "./app-shell.module.css";
import { Badge, Button, DropdownMenu, type DropdownItem, Tabs, TabsList, TabsTrigger, UserMenu } from "@/components/ui";

/** Tab icons: shapes with closed outlines, so the soft fill (see .tabIcon) reads as a filled icon. */
const TAB_ICON = { home: House, facilities: Building2, emissions: ChartColumnBig, reports: FileText, organisations: LayoutGrid, requests: Inbox, collect: ClipboardList, overview: LayoutDashboard, history: FileClock } as const;

export interface ShellProps {
  user: User;
  tabs: TabDef[];
  tab: string;
  onTabChange: (tab: string) => void;
  /** Left of the navigation, after the logo: an organisation switcher, a static name, or the console label. */
  context: { label: string; mark?: string; items?: DropdownItem[] };
  /** Period selector; omitted for the Platform Admin. */
  period?: { value: string; options: string[]; onChange: (value: string) => void };
  showSettings: boolean;
  /** Opens Settings (Org Admin: People, Facilities, Plan). */
  onSettings?: () => void;
  banner: { date: string; title: React.ReactNode; summary?: React.ReactNode; badge?: string; picker?: { label: string; items: DropdownItem[] } };
  /** Shown in the sticky tab bar once the banner has scrolled away. */
  stickyContext: string;
  onSignOut: () => void;
  children: React.ReactNode;
}

export function AppShell({ user, tabs, tab, onTabChange, context, period, showSettings, onSettings, banner, stickyContext, onSignOut, children }: ShellProps) {
  const [scrolled, setScrolled] = useState(false);
  const [stuck, setStuck] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  const heroInner = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const scroller = frame.current;
    if (!scroller) return;
    const onScroll = () => {
      const navHeight = nav.current?.offsetHeight ?? 56;
      const scrollTop = scroller.scrollTop;
      // The sticky bar sits below the frame's border, so count it (clientTop) or the bar never reads as stuck.
      const frameTop = scroller.getBoundingClientRect().top + scroller.clientTop;
      setScrolled(scrollTop > 8);
      setStuck((bar.current?.getBoundingClientRect().top ?? 1e9) <= frameTop + navHeight + .5);
      const inner = heroInner.current, banner = hero.current;
      if (!inner || !banner || reduced) return;
      const p = Math.min(1, Math.max(0, scrollTop / Math.max(1, banner.offsetHeight - 60)));
      inner.style.opacity = String(1 - Math.max(0, (p - .35) / .65));
      inner.style.transform = `translateY(${p * -12}px)`;
    };
    onScroll();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => scroller.removeEventListener("scroll", onScroll);
  }, [reduced]);

  const mark = context.mark ? <span className={styles.mark}>{context.mark}</span> : null;

  return <div className={styles.viewport}>
    <div ref={frame} className={styles.appFrame}>
      <header ref={nav} className={`${styles.nav} on-dark`} data-frost={scrolled || undefined}>
        <div className={styles.navInner}>
          <div className={styles.brand}><Image src="/images/sa-nest-symbol.png" alt="" width={28} height={28} className={styles.logo} priority />SA Nest</div>
          <span className={styles.divider} aria-hidden="true" />
          <div className={styles.org}>
            {context.items
              ? <DropdownMenu label={context.label} icon={mark} items={context.items} />
              : <span className={styles.staticContext}>{mark}<span className={styles.staticLabel}>{context.label}</span></span>}
          </div>
          <div className={styles.spacer} />
          {period ? <div className={styles.period}><DropdownMenu label={period.value} items={period.options.map(p => ({ label: p, onSelect: () => period.onChange(p) }))} /></div> : null}
          <div className={styles.tools}>
            <Button variant="ghost" size="sm" aria-label="Search" className={styles.iconButton}><Search size={17} /></Button>
            <Button variant="ghost" size="sm" aria-label="Notifications" className={styles.iconButton}><Bell size={17} /><span className={styles.dot} aria-hidden="true" /></Button>
            {showSettings ? <Button variant="ghost" size="sm" aria-label="Settings" className={`${styles.iconButton} ${styles.hideMobile}`} onClick={onSettings} aria-pressed={tab === "settings"}><Settings size={17} /></Button> : null}
          </div>
          <UserMenu
            user={{ name: user.name, email: user.email, plan: ROLE_LABEL[user.role] }}
            showTheme={false}
            items={[{ label: "Profile" }, { label: "My activity" }, { label: "Help" }, { label: "Switch role", onSelect: onSignOut }]}
            onSignOut={onSignOut}
          />
        </div>
      </header>

      <section ref={hero} className={`${styles.hero} on-dark`} aria-label="Summary">
        <Image src="/images/sustainable-district-v2.webp" alt="" fill priority sizes="100vw" className={styles.heroImage} />
        <div className={styles.heroScrim} aria-hidden="true" />
        <div ref={heroInner} className={styles.heroInner}>
          <div className={styles.date}>{banner.date}{banner.badge ? <Badge size="sm" className={styles.roleBadge}>{banner.badge}</Badge> : null}</div>
          <h1 className={styles.greeting}>{banner.title}</h1>
          {banner.picker ? <div className={styles.picker}><DropdownMenu label={banner.picker.label} items={banner.picker.items} /></div> : null}
          {banner.summary ? <p className={styles.summary}>{banner.summary}</p> : null}
        </div>
      </section>

      <div ref={bar} className={styles.tabbar} data-stuck={stuck || undefined}>
        <div className={styles.tabbarInner}>
          <Tabs variant="underline" value={tab} onValueChange={onTabChange}>
            <TabsList aria-label="Main">
              {tabs.map(t => { const Icon = TAB_ICON[t.icon]; return <TabsTrigger key={t.value} value={t.value}><span className={styles.tabLabel}><Icon size={17} aria-hidden="true" className={styles.tabIcon} />{t.label}</span></TabsTrigger>; })}
            </TabsList>
          </Tabs>
          <span className={styles.context} aria-hidden={!stuck}>{stickyContext}</span>
        </div>
      </div>

      <main className={styles.main}>{children}</main>
    </div>

    <nav className={styles.bottomBar} aria-label="Main (mobile)">
      {tabs.map(t => {
        const Icon = TAB_ICON[t.icon];
        return <button key={t.value} type="button" className={styles.bottomItem} data-active={tab === t.value || undefined} aria-current={tab === t.value ? "page" : undefined} onClick={() => onTabChange(t.value)}><Icon size={18} aria-hidden="true" className={styles.tabIcon} />{t.label}</button>;
      })}
    </nav>
  </div>;
}
