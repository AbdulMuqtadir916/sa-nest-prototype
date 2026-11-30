"use client";

/*
 * Organisation › People: everyone in one organisation, by level (Org Admins, CXOs, Managers, Engineers), with how many
 * there are. Choosing a person opens a drawer: their role, status, the facilities they work at (or "the whole
 * organisation" for Org Admins and CXOs), who they report to and who reports to them.
 * View only here; people are invited and changed in Settings › People or on a facility's People tab.
 */
import { useState } from "react";
import { Building2, ChevronRight, Globe2, Mail, MapPin } from "lucide-react";
import { Avatar, Drawer, DrawerContent, EmptyState, StatusBadge } from "@/components/ui";
import { useFacilities, usePeople } from "@/lib/people";
import { ROLE_LABEL } from "@/lib/roles";
import type { Facility, Organisation, Person } from "@/types/domain";
import { locationOf } from "../add-data/facility-context";
import styles from "./organisations.module.css";

const LEVELS: { role: Person["role"]; title: string; plain: string }[] = [
  { role: "org-admin", title: "Org Admins", plain: "Run the organisation: people, facilities, periods and reports" },
  { role: "cxo", title: "CXOs", plain: "See the whole organisation, view only, plus reports" },
  { role: "manager", title: "Managers", plain: "Follow progress at their facilities, view only" },
  { role: "engineer", title: "Engineers", plain: "Add data for their facilities" },
];
const WHOLE_ORG: Person["role"][] = ["org-admin", "cxo"];

export function OrgPeople({ org }: { org: Organisation }) {
  const people = usePeople().filter(p => p.orgId === org.id);
  const facilities = useFacilities();
  const [openId, setOpenId] = useState<string | null>(null);
  const open = people.find(p => p.id === openId);
  const count = (s: Person["status"]) => people.filter(p => p.status === s).length;
  const where = (p: Person) => WHOLE_ORG.includes(p.role) ? "Whole organisation"
    : p.facilityIds.map(id => facilities.find(f => f.id === id)?.name).filter(Boolean).join(", ") || "No facility yet";

  if (!people.length) return <EmptyState title={`No one in ${org.name} yet`} description="Invite its first people in Settings › People, or add them to a facility from its People tab." />;

  return <div className={styles.people}>
    <div className={styles.peopleSummary}>
      <b className="num">{people.length}</b><span>{people.length === 1 ? "person" : "people"} in {org.name}</span>
      <span className={styles.peopleStats}>
        {count("active") ? <span>{count("active")} active</span> : null}
        {count("invited") ? <span>{count("invited")} invited</span> : null}
        {count("expired") ? <span>{count("expired")} invitation expired</span> : null}
        {count("deactivated") ? <span>{count("deactivated")} deactivated</span> : null}
      </span>
    </div>

    {LEVELS.map(level => {
      const list = people.filter(p => p.role === level.role).sort((a, b) => Number(a.status === "deactivated") - Number(b.status === "deactivated") || a.name.localeCompare(b.name));
      return <section key={level.role} className={styles.level} aria-label={`${level.title}: ${list.length}`}>
        <header><h3>{level.title}</h3><span className={`${styles.levelCount} num`}>{list.length}</span><small>{level.plain}</small></header>
        {list.length ? <ul className={styles.personList}>
          {list.map(p => <li key={p.id}>
            <button type="button" className={styles.personRow} data-inactive={p.status === "deactivated" || undefined} onClick={() => setOpenId(p.id)} aria-label={`${p.name}, ${ROLE_LABEL[p.role]}. Show details`}>
              <Avatar name={p.name} size="sm" />
              <span className={styles.personMain}><b>{p.name}</b><small>{WHOLE_ORG.includes(p.role) ? <Globe2 size={12} aria-hidden="true" /> : <Building2 size={12} aria-hidden="true" />}{where(p)}</small></span>
              {p.status !== "active" ? <StatusBadge status={p.status} /> : null}
              <ChevronRight size={16} aria-hidden="true" className={styles.chevron} />
            </button>
          </li>)}
        </ul> : <p className={styles.muted}>None yet.</p>}
      </section>;
    })}

    {open ? <PersonDrawer person={open} people={people} facilities={facilities} onClose={() => setOpenId(null)} onOpen={setOpenId} /> : null}
  </div>;
}

function PersonDrawer({ person, people, facilities, onClose, onOpen }: { person: Person; people: Person[]; facilities: Facility[]; onClose: () => void; onOpen: (id: string) => void }) {
  const wholeOrg = WHOLE_ORG.includes(person.role);
  const sites = person.facilityIds.map(id => facilities.find(f => f.id === id)).filter((f): f is Facility => Boolean(f));
  const manager = people.find(p => p.id === person.reportsTo);
  const reports = people.filter(p => p.reportsTo === person.id && p.status !== "deactivated");
  return <Drawer open onOpenChange={o => { if (!o) onClose(); }}>
    <DrawerContent title={person.name} description={`${ROLE_LABEL[person.role]} · ${LEVELS.find(l => l.role === person.role)?.plain}`} side="right">
      <div className={styles.drawerBody}>
        <div className={styles.drawerTop}>
          <Avatar name={person.name} size="lg" />
          <span className={styles.drawerWho}>
            <span className={styles.drawerMeta}><Mail size={13} aria-hidden="true" />{person.email}</span>
            <span className={styles.drawerMeta}>{person.status === "invited" ? "Invited" : person.status === "deactivated" ? "Joined" : "Since"} {person.since}</span>
          </span>
          <StatusBadge status={person.status} />
        </div>

        <section className={styles.drawerSection} aria-label="Facilities">
          <h4>{wholeOrg ? "Sees" : `Works at ${sites.length} ${sites.length === 1 ? "facility" : "facilities"}`}</h4>
          {wholeOrg
            ? <p className={styles.wholeOrg}><Globe2 size={15} aria-hidden="true" />The whole organisation: every facility and Organisation-wide sources.</p>
            : sites.length
              ? <ul className={styles.siteList}>{sites.map(f => <li key={f.id}>
                <span className={styles.siteIcon}><Building2 size={15} aria-hidden="true" /></span>
                <span><b>{f.name}</b><small><MapPin size={11} aria-hidden="true" />{f.type} · {locationOf(f)}{f.archived ? " · archived" : ""}</small></span>
                <small className={styles.siteRole}>{person.role === "engineer" ? "Adds data" : "Follows"}</small>
              </li>)}</ul>
              : <p className={styles.muted}>Not assigned to a facility yet.</p>}
        </section>

        {person.role === "engineer" ? <section className={styles.drawerSection} aria-label="Reports to">
          <h4>Reports to</h4>
          {manager ? <button type="button" className={styles.miniPerson} onClick={() => onOpen(manager.id)}><Avatar name={manager.name} size="sm" /><span className={styles.miniText}><b>{manager.name}</b><small>Manager</small></span><ChevronRight size={14} aria-hidden="true" /></button>
            : <p className={styles.muted}>No Manager: assign one in Settings › People.</p>}
        </section> : null}

        {person.role === "manager" ? <section className={styles.drawerSection} aria-label="Direct reports">
          <h4>{reports.length} direct {reports.length === 1 ? "report" : "reports"}</h4>
          {reports.length ? <ul className={styles.miniList}>{reports.map(r => <li key={r.id}>
            <button type="button" className={styles.miniPerson} onClick={() => onOpen(r.id)}><Avatar name={r.name} size="sm" /><span className={styles.miniText}><b>{r.name}</b><small>Engineer{r.status === "invited" ? " · invited" : ""}</small></span><ChevronRight size={14} aria-hidden="true" /></button>
          </li>)}</ul> : <p className={styles.muted}>No Engineers report to them.</p>}
        </section> : null}

        <p className={styles.muted}>Change roles and facilities in Settings › People, or on a facility&rsquo;s People tab.</p>
      </div>
    </DrawerContent>
  </Drawer>;
}
