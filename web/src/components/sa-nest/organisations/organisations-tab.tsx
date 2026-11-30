"use client";

/*
 * Organisations tab (Org Admin; replaces Facilities). **Needs PO**
 *   List   "All organisations" (consolidated) and every organisation the Org Admin runs, with this month's progress.
 *          Add organisation: up to 10.
 *   One    an organisation's facilities (the Facilities list, filtered), Add facility: up to 10 per organisation.
 *   All    every organisation consolidated: totals, by organisation, every facility.
 * Opening one also sets the top-bar choice (lib/organisations useOrgScope), so Home, Emissions and Reports follow it.
 * CXOs belong to one organisation: their "Organisation" tab opens straight on it (Facilities · People), read-only.
 */
import { useState } from "react";
import { Building2, ChevronRight, LayoutGrid, Plus, Users } from "lucide-react";
import { Breadcrumb, Button, Tabs, TabsList, TabsTrigger, CompletenessMeter, Dialog, DialogContent, EmissionValue, EmptyState, Input, LimitMeter, Panel, Select, StatusBadge, formatAmount } from "@/components/ui";
import { useEmissions } from "@/lib/analytics";
import { ALL_ORGS, LIMITS, addOrganisation, setOrgScope, sitesIn, useOrgScope, useOrganisations } from "@/lib/organisations";
import { activeFacilities, useFacilities, usePeople } from "@/lib/people";
import { can } from "@/lib/roles";
import type { Organisation, User } from "@/types/domain";
import { FacilitiesTab } from "../facilities/facilities-tab";
import { OrgPeople } from "./org-people";
import { AddFacilityDialog } from "../settings/settings-page";
import styles from "./organisations.module.css";

type Say = (r: { ok: true; message: string } | { ok: false; error: string }) => void;
const SECTORS = ["Hospitality", "Healthcare", "Real estate", "Retail", "Education", "Logistics", "Manufacturing", "Government", "Other"];

export function OrganisationsTab({ user, period, view, onView, adding, onAdding }: {
  user: User; period: string;
  /** "list" shows every organisation; "page" shows the one chosen (or All organisations). */
  view: "list" | "page"; onView: (v: "list" | "page") => void;
  /** The Add organisation dialog (also opened from the top-bar menu). */
  adding: boolean; onAdding: (open: boolean) => void;
}) {
  const orgs = useOrganisations();
  const scope = useOrgScope();
  const facilities = activeFacilities(useFacilities());
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const say: Say = r => setNotice(r.ok ? { text: r.message } : { text: r.error, error: true });
  const canManage = can(user, "facility.manage");
  const open = (id: string) => { setOrgScope(id); onView("page"); setNotice(undefined); };
  const toList = () => { onView("list"); setNotice(undefined); };
  const noticeEl = notice ? <p className={styles.notice} data-error={notice.error || undefined} role="status">{notice.text}</p> : null;
  // One organisation only (CXO): its page, with no list to go back to.
  if (user.role !== "org-admin") {
    const own = orgs.find(o => o.id === (user.orgIds.includes(scope) ? scope : user.orgIds[0]));
    return own ? <OrganisationPage user={user} period={period} org={own} used={sitesIn(facilities, own.id).length} canManage={false} say={say} notice={noticeEl} /> : null;
  }
  const addDialog = adding ? <AddOrganisationDialog user={user} onClose={() => onAdding(false)} onAdded={(org, message) => { onAdding(false); open(org.id); setNotice({ text: message }); }} /> : null;

  if (view === "page" && scope === ALL_ORGS) return <>
    <AllOrganisations user={user} period={period} orgs={orgs} onBack={toList} onOpen={open} notice={noticeEl} />{addDialog}
  </>;
  const org = orgs.find(o => o.id === scope);
  if (view === "page" && org) return <>
    <OrganisationPage user={user} period={period} org={org} used={sitesIn(facilities, org.id).length} canManage={canManage} onBack={toList} say={say} notice={noticeEl} />{addDialog}
  </>;

  const atLimit = orgs.length >= LIMITS.organisations;
  return <div className={styles.page}>
    <header className={styles.head}>
      <div>
        <h2>Organisations</h2>
        <p>{period} · {orgs.length} of {LIMITS.organisations} organisations · {facilities.filter(f => sitesIn([f], f.orgId).length).length} facilities</p>
      </div>
      {canManage ? <Button variant="primary" onClick={() => onAdding(true)} disabled={atLimit}><Plus size={15} />Add organisation</Button> : null}
    </header>
    {noticeEl}
    {atLimit ? <LimitMeter label="Organisations" used={orgs.length} limit={LIMITS.organisations} /> : null}

    <AllCard period={period} orgs={orgs} onOpen={() => open(ALL_ORGS)} />
    <div className={styles.grid}>
      {orgs.map(o => <OrgCard key={o.id} org={o} period={period} onOpen={() => open(o.id)} />)}
      {canManage && !atLimit ? <button type="button" className={styles.addCard} onClick={() => onAdding(true)}>
        <span className={styles.addIcon} aria-hidden="true"><Plus size={20} /></span>
        <b>Add organisation</b>
        <small>{LIMITS.organisations - orgs.length} of {LIMITS.organisations} left · each can have up to {LIMITS.facilitiesPerOrganisation} facilities</small>
      </button> : null}
    </div>
    {addDialog}
  </div>;
}

/** The organisation's logo square. */
function Mark({ org, size = 40 }: { org?: Organisation; size?: number }) {
  return <span className={styles.mark} style={{ width: size, height: size }} aria-hidden="true">{org ? org.mark : <LayoutGrid size={size / 2} />}</span>;
}

function AllCard({ period, orgs, onOpen }: { period: string; orgs: Organisation[]; onOpen: () => void }) {
  const ids = activeFacilities(useFacilities()).map(f => f.id);
  const e = useEmissions(ids, period);
  return <button type="button" className={`${styles.card} ${styles.allCard}`} onClick={onOpen} aria-label="Open All organisations">
    <span className={styles.cardHead}>
      <Mark />
      <span className={styles.cardTitle}><b>All organisations</b><small>Consolidated · {orgs.length} organisations · {e.byFacility.length} facilities and sources</small></span>
      <ChevronRight size={18} aria-hidden="true" className={styles.chevron} />
    </span>
    <span className={styles.allRow}>
      <CompletenessMeter submitted={e.done} total={e.total} label="All organisations sources submitted" />
      <span className={styles.figures}>
        <EmissionValue value={Math.round(e.tonnes * 10) / 10} size="sm" />
        <small>Scope 1 {formatAmount(e.scope1, 1)} · Scope 2 {formatAmount(e.scope2, 1)} · Scope 3 {formatAmount(e.scope3, 1)}</small>
      </span>
    </span>
  </button>;
}

function OrgCard({ org, period, onOpen }: { org: Organisation; period: string; onOpen: () => void }) {
  const all = activeFacilities(useFacilities()).filter(f => f.orgId === org.id);
  const sites = sitesIn(all, org.id);
  const people = usePeople().filter(p => p.orgId === org.id).length;
  const e = useEmissions(all.map(f => f.id), period);
  const missing = e.total - e.done;
  return <button type="button" className={styles.card} onClick={onOpen} aria-label={`Open ${org.name}`}>
    <span className={styles.cardHead}>
      <Mark org={org} />
      <span className={styles.cardTitle}><b>{org.name}</b><small>{[org.sector, org.country].filter(Boolean).join(" · ")}</small></span>
      <ChevronRight size={18} aria-hidden="true" className={styles.chevron} />
    </span>
    <span className={styles.facCount}><Building2 size={13} aria-hidden="true" />{sites.length} of {LIMITS.facilitiesPerOrganisation} facilities<Users size={13} aria-hidden="true" className={styles.gapIcon} />{people} {people === 1 ? "person" : "people"}</span>
    {sites.length || e.total
      ? <>
        <CompletenessMeter submitted={e.done} total={e.total} label={`${org.name} sources submitted`} />
        <span className={styles.cardFoot}>
          <EmissionValue value={Math.round(e.tonnes * 10) / 10} size="sm" />
          {missing ? <StatusBadge status="missing" label={`${missing} missing`} /> : <StatusBadge status="submitted" label="Complete" />}
        </span>
      </>
      : <span className={styles.muted}>No facilities yet. Open it to add the first one.</span>}
  </button>;
}

function OrganisationPage({ user, period, org, used, canManage, onBack, say, notice }: { user: User; period: string; org: Organisation; used: number; canManage: boolean; /** Back to the list (Org Admin); none for a CXO's own organisation. */ onBack?: () => void; say: Say; notice: React.ReactNode }) {
  const trail = onBack ? [{ label: "Organisations", onClick: onBack }, { label: org.name }] : [{ label: org.name }];
  const [adding, setAdding] = useState(false);
  const [section, setSection] = useState<"facilities" | "people">("facilities");
  const peopleCount = usePeople().filter(p => p.orgId === org.id).length;
  const full = used >= LIMITS.facilitiesPerOrganisation;
  const addButton = canManage ? <Button variant="primary" onClick={() => setAdding(true)} disabled={full}><Plus size={15} />Add facility</Button> : null;
  const header = <div className={styles.pageHead}>
    {onBack ? <Breadcrumb items={trail} /> : null}
    <header className={styles.head}>
      <div className={styles.orgTitle}>
        <Mark org={org} size={48} />
        <div>
          <h2>{org.name}</h2>
          <p>{[org.sector, org.country].filter(Boolean).join(" · ")} · {canManage ? `${used} of ${LIMITS.facilitiesPerOrganisation} facilities` : `${used} ${used === 1 ? "facility" : "facilities"}`} · {peopleCount} {peopleCount === 1 ? "person" : "people"} · {period}</p>
        </div>
      </div>
      {section === "facilities" ? addButton : null}
    </header>
    {notice}
    <Tabs value={section} onValueChange={v => setSection(v as "facilities" | "people")}>
      <TabsList aria-label={`${org.name} sections`}>
        <TabsTrigger value="facilities">Facilities · {used}</TabsTrigger>
        <TabsTrigger value="people">People · {peopleCount}</TabsTrigger>
      </TabsList>
    </Tabs>
    {canManage && section === "facilities" && used >= LIMITS.facilitiesPerOrganisation - 2 ? <LimitMeter label="Facilities" used={used} limit={LIMITS.facilitiesPerOrganisation} /> : null}
  </div>;
  if (section === "people") return <div className={styles.page}>{header}<OrgPeople org={org} /></div>;
  return <div className={styles.page}>
    <FacilitiesTab key={`${org.id}-${period}`} user={user} period={period} orgId={org.id} header={header}
      trail={trail}
      empty={<EmptyState title="No facilities yet" description={!canManage ? `${org.name} has no facilities yet.` : `Add ${org.name}'s first site: a hotel, clinic, office or warehouse. Then add its equipment and meters from Data collection.`}
        action={addButton} />} />
    {adding ? <AddFacilityDialog user={user} org={org} say={say} onClose={() => setAdding(false)} /> : null}
  </div>;
}

function AllOrganisations({ user, period, orgs, onBack, onOpen, notice }: { user: User; period: string; orgs: Organisation[]; onBack: () => void; onOpen: (id: string) => void; notice: React.ReactNode }) {
  const facilities = activeFacilities(useFacilities());
  const e = useEmissions(facilities.map(f => f.id), period);
  const header = <div className={styles.pageHead}>
    <Breadcrumb items={[{ label: "Organisations", onClick: onBack }, { label: "All organisations" }]} />
    <header className={styles.head}>
      <div className={styles.orgTitle}>
        <Mark size={48} />
        <div>
          <h2>All organisations</h2>
          <p>Consolidated across {orgs.length} organisations · {period}</p>
        </div>
      </div>
    </header>
    {notice}
    <div className={styles.tiles}>
      <div className={styles.tile}><span>Total</span><b className="num">{formatAmount(e.tonnes, 1)} tCO₂e</b><small>{e.periodLabel}{e.monthChange ? ` · ${e.monthChange} on last month` : ""}</small></div>
      <div className={styles.tile}><span>Scope 1</span><b className="num">{formatAmount(e.scope1, 1)} t</b><small>Fuel and refrigerants</small></div>
      <div className={styles.tile}><span>Scope 2</span><b className="num">{formatAmount(e.scope2, 1)} t</b><small>Electricity and cooling</small></div>
      <div className={styles.tile}><span>Scope 3</span><b className="num">{formatAmount(e.scope3, 1)} t</b><small>Water, purchases, waste, travel</small></div>
      <div className={styles.tile}><span>Data in</span><b className="num">{e.coverage}%</b><small>{e.done} of {e.total} sources{e.estimated ? ` · ${e.estimated} estimated` : ""}</small></div>
    </div>
    <Panel title="By organisation">
      <ul className={styles.byOrg}>
        {orgs.map(o => <ByOrgRow key={o.id} org={o} period={period} total={e.tonnes} onOpen={() => onOpen(o.id)} />)}
      </ul>
    </Panel>
    <h3 className={styles.subhead}>Every facility</h3>
  </div>;
  return <div className={styles.page}>
    <FacilitiesTab key={`all-${period}`} user={user} period={period} header={header} trail={[{ label: "Organisations", onClick: onBack }, { label: "All organisations" }]} />
  </div>;
}

function ByOrgRow({ org, period, total, onOpen }: { org: Organisation; period: string; total: number; onOpen: () => void }) {
  const all = activeFacilities(useFacilities()).filter(f => f.orgId === org.id);
  const e = useEmissions(all.map(f => f.id), period);
  const share = total ? Math.round((e.tonnes / total) * 100) : 0;
  return <li>
    <span className={styles.rowName}><Mark org={org} size={32} /><span><b>{org.name}</b><small>{sitesIn(all, org.id).length} facilities</small></span></span>
    <CompletenessMeter submitted={e.done} total={e.total} label={`${org.name} sources submitted`} />
    <span className={styles.rowFigure}><b className="num">{formatAmount(e.tonnes, 1)} t</b><small>{share}% of the total</small></span>
    <Button variant="ghost" size="sm" onClick={onOpen}>Open<ChevronRight size={14} /></Button>
  </li>;
}

function AddOrganisationDialog({ user, onClose, onAdded }: { user: User; onClose: () => void; onAdded: (org: Organisation, message: string) => void }) {
  const [name, setName] = useState("");
  const [sector, setSector] = useState("Hospitality");
  const [country, setCountry] = useState("Qatar");
  const [error, setError] = useState<string>();
  const left = LIMITS.organisations - useOrganisations().length;
  function save() {
    const r = addOrganisation(user, { name, sector, country });
    if (!r.ok) { setError(r.error); return; }
    onAdded(r.org, r.message);
  }
  return <Dialog open onOpenChange={o => { if (!o) onClose(); }}>
    <DialogContent title="Add an organisation" description={`A company whose emissions you report. It gets its own facilities (up to ${LIMITS.facilitiesPerOrganisation}), people and reports. ${left} of ${LIMITS.organisations} left.`}>
      <form className={styles.dialogBody} onSubmit={ev => { ev.preventDefault(); save(); }}>
        <Input label="Name" placeholder="Pearl Residences" value={name} onChange={ev => { setName(ev.target.value); setError(undefined); }} autoFocus />
        <div className={styles.twoCol}>
          <Select label="Sector" value={sector} onValueChange={setSector} options={SECTORS.map(s => ({ value: s, label: s }))} />
          <Input label="Country" value={country} onChange={ev => setCountry(ev.target.value)} />
        </div>
        {error ? <p className={styles.error} role="alert">{error}</p> : null}
        <div className={styles.actions}><Button type="button" variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit" variant="primary"><Plus size={14} />Add organisation</Button></div>
      </form>
    </DialogContent>
  </Dialog>;
}
