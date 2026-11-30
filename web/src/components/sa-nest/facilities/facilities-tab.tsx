"use client";

/*
 * Facilities tab (IA.md §3): Org Admin, CXO and Manager.
 *   List   every facility this person can see (lib/roles can(user, "facility.view")), with this month's progress.
 *          Organisation-wide (the fleet) is listed for Org Admins and CXOs only.
 *   Page   one facility: Overview · Data collection · Assets · People (facility-page.tsx).
 * Org Admins can add data and manage assets; CXOs and Managers see the same screens without edit controls.
 */
import { useMemo, useState } from "react";
import { Building2, ChevronRight, MapPin, Truck } from "lucide-react";
import { CompletenessMeter, EmissionValue, EmptyState, StatusBadge, type BreadcrumbItem } from "@/components/ui";
import { useOrganisations, useScopedFacilities } from "@/lib/organisations";
import { ORG_WIDE, can } from "@/lib/roles";
import { periodFor, progressOf, useSourcesByFacility } from "@/lib/sources";
import type { User } from "@/types/domain";
import { locationOf } from "../add-data/facility-context";
import { FacilityPage } from "./facility-page";
import styles from "./facilities.module.css";

export function FacilitiesTab({ user, period, orgId, header, trail, empty }: {
  user: User; period: string;
  /** Only this organisation's facilities (Organisations tab); otherwise the organisation chosen in the top bar. */
  orgId?: string;
  /** Replaces the default heading (Organisations tab: the organisation's own header). */
  header?: React.ReactNode;
  /** Breadcrumbs before the facility on its page, e.g. Organisations › Qatar Hotel Group. */
  trail?: BreadcrumbItem[];
  /** Shown when there are no facilities yet. */
  empty?: React.ReactNode;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const scoped = useScopedFacilities();
  const visible = scoped.filter(f => (!orgId || f.orgId === orgId) && can(user, "facility.view", f.id));
  const ids = useMemo(() => visible.map(f => f.id), [visible]);
  const byFacility = useSourcesByFacility(ids, periodFor(period).id);
  const open = visible.find(f => f.id === openId);
  // Facilities from more than one organisation (All organisations): name the organisation on each card.
  const orgs = useOrganisations();
  const orgName = new Set(visible.map(f => f.orgId)).size > 1 ? (id: string) => orgs.find(o => o.id === id)?.name : () => undefined;

  if (open) return <FacilityPage facility={open} user={user} period={period} trail={trail} onBack={() => setOpenId(null)} />;

  const sites = visible.filter(f => f.id !== ORG_WIDE);
  const orgWide = visible.find(f => f.id === ORG_WIDE);
  const readOnly = !can(user, "data.add", sites[0]?.id);

  return <div className={styles.list}>
    {header ?? <header className={styles.listHead}>
      <div>
        <h2>{user.role === "manager" ? "Your facilities" : "Facilities"}</h2>
        <p>{period} · {sites.length} {sites.length === 1 ? "facility" : "facilities"}{orgWide ? " and organisation-wide sources" : ""}{readOnly ? " · view only" : ""}</p>
      </div>
    </header>}

    {!sites.length && !orgWide ? (empty ?? <EmptyState title="No facilities yet" description="Facilities appear here once your Org Admin adds them." />) : null}
    <div className={styles.grid}>
      {sites.map(f => {
        const p = progressOf(byFacility[f.id] ?? []);
        const missing = p.total - p.done;
        return <button key={f.id} type="button" className={styles.card} onClick={() => setOpenId(f.id)} aria-label={`Open ${f.name}`}>
          <span className={styles.cardHead}>
            <span className={styles.cardIcon}><Building2 size={18} aria-hidden="true" /></span>
            <span className={styles.cardTitle}><b>{f.name}</b><span className={styles.typeTag}>{f.type}</span>{orgName(f.orgId) ? <span className={styles.orgTag}>{orgName(f.orgId)}</span> : null}</span>
            <ChevronRight size={18} aria-hidden="true" className={styles.chevron} />
          </span>
          <span className={styles.where}><MapPin size={13} aria-hidden="true" />{locationOf(f)}</span>
          <CompletenessMeter submitted={p.done} total={p.total} label={`${f.name} sources submitted`} />
          <span className={styles.cardFoot}>
            <EmissionValue value={Math.round(p.tonnes * 10) / 10} size="sm" />
            <span className={styles.badges}>
              {p.total === 0 ? <span className={styles.muted}>Nothing set up yet</span> : missing ? <StatusBadge status="missing" label={`${missing} missing`} /> : <StatusBadge status="submitted" label="Complete" />}
              {p.estimated ? <StatusBadge status="estimated" label={`${p.estimated} estimated`} /> : null}
            </span>
          </span>
          <span className={styles.cardPeople}>{f.engineers.length ? `Engineers: ${f.engineers.join(", ")}` : "No Engineer assigned"}{f.managers.length ? ` · Managers: ${f.managers.join(", ")}` : ""}</span>
        </button>;
      })}
    </div>

    {orgWide ? (() => {
      const p = progressOf(byFacility[orgWide.id] ?? []);
      return <button type="button" className={`${styles.card} ${styles.orgCard}`} onClick={() => setOpenId(orgWide.id)} aria-label="Open Organisation-wide">
        <span className={styles.cardHead}>
          <span className={styles.cardIcon}><Truck size={18} aria-hidden="true" /></span>
          <span className={styles.cardTitle}><b>{orgWide.name}</b><span className={styles.typeTag}>Organisation-level</span></span>
          <ChevronRight size={18} aria-hidden="true" className={styles.chevron} />
        </span>
        <span className={styles.where}>Vehicle fleet, business travel and other central sources, not tied to one facility.</span>
        <span className={styles.orgRow}>
          <CompletenessMeter submitted={p.done} total={p.total} label="Organisation-wide sources submitted" />
          <EmissionValue value={Math.round(p.tonnes * 10) / 10} size="sm" />
        </span>
      </button>;
    })() : null}
  </div>;
}
