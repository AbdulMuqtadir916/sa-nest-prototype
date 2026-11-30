"use client";

/*
 * Facility › People: who works at this facility. The Org Admin adds people here without going to Settings:
 *   Add people   assign someone already in the organisation, or invite someone new straight to this facility
 *   Remove       take someone off this facility (they stay in the organisation; Settings › People for the rest)
 * Same rules as Settings (lib/people.ts): every Engineer reports to one Manager, plan limits block adding.
 * Everyone else sees the list, read-only.
 */
import { useState } from "react";
import { Mail, UserMinus, UserPlus } from "lucide-react";
import { Avatar, Button, Dialog, DialogContent, Input, SegmentedControl, Select, StatusBadge } from "@/components/ui";
import { assignPerson, invitePerson, usePeople } from "@/lib/people";
import { ROLE_LABEL, can } from "@/lib/roles";
import type { Facility, Person, User } from "@/types/domain";
import styles from "./facilities.module.css";

type Say = (r: { ok: true; message: string } | { ok: false; error: string }) => void;
const NOTE = { manager: "Follows progress, view only", engineer: "Submits this facility's data" } as const;

export function FacilityPeople({ facility, user }: { facility: Facility; user: User }) {
  const all = usePeople().filter(p => p.orgId === facility.orgId);
  const here = all.filter(p => p.status !== "deactivated" && (p.role === "manager" || p.role === "engineer") && p.facilityIds.includes(facility.id))
    .sort((a, b) => (a.role === b.role ? a.name.localeCompare(b.name) : a.role === "manager" ? -1 : 1));
  const canManage = can(user, "people.manage");
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const say: Say = r => setNotice(r.ok ? { text: r.message } : { text: r.error, error: true });
  const engineers = here.filter(p => p.role === "engineer");

  function remove(p: Person) {
    say(assignPerson(user, p.id, p.facilityIds.filter(id => id !== facility.id), p.reportsTo));
  }

  return <section className={styles.people} aria-label="People">
    {canManage ? <div className={styles.peopleHead}>
      <p>{here.length ? `${here.length} ${here.length === 1 ? "person works" : "people work"} at ${facility.name}` : `No one works at ${facility.name} yet`}</p>
      <Button variant="primary" size="sm" onClick={() => { setAdding(true); setNotice(undefined); }}><UserPlus size={15} />Add people</Button>
    </div> : null}
    {notice ? <p className={styles.notice} data-error={notice.error || undefined} role="status">{notice.text}</p> : null}

    {here.length ? <ul>
      {here.map(p => <li key={p.id}>
        <Avatar name={p.name} size="sm" />
        <span><b>{p.name}</b><small>{ROLE_LABEL[p.role]} · {NOTE[p.role as "manager" | "engineer"]}{p.role === "engineer" && p.reportsTo ? ` · reports to ${all.find(m => m.id === p.reportsTo)?.name ?? "—"}` : ""}</small></span>
        {p.status === "active" ? <StatusBadge status="active" /> : <StatusBadge status="invited" />}
        {canManage ? <Button variant="ghost" size="sm" onClick={() => remove(p)} aria-label={`Remove ${p.name} from ${facility.name}`}><UserMinus size={14} />Remove</Button> : null}
      </li>)}
    </ul> : null}
    {!engineers.length ? <p className={styles.warnLine}>No Engineer is assigned, so no one can add this facility&rsquo;s data.{canManage ? " Add one with Add people." : " Your Org Admin assigns one."}</p> : null}
    {!canManage ? <p className={styles.muted}>The Org Admin adds and removes people here.</p> : null}

    {adding ? <AddPeopleDialog facility={facility} user={user} people={all} say={say} onClose={() => setAdding(false)} /> : null}
  </section>;
}

function AddPeopleDialog({ facility, user, people, say, onClose }: { facility: Facility; user: User; people: Person[]; say: Say; onClose: () => void }) {
  const candidates = people.filter(p => p.status !== "deactivated" && (p.role === "manager" || p.role === "engineer") && !p.facilityIds.includes(facility.id));
  const managers = people.filter(p => p.role === "manager" && p.status !== "deactivated");
  const managerHere = managers.find(m => m.facilityIds.includes(facility.id));
  const [mode, setMode] = useState<"existing" | "new">(candidates.length ? "existing" : "new");
  // Existing person
  const [personId, setPersonId] = useState(candidates[0]?.id);
  const person = candidates.find(p => p.id === personId);
  // New person
  const [name, setName] = useState(""); const [email, setEmail] = useState("");
  const [role, setRole] = useState<"engineer" | "manager">("engineer");
  const [reportsTo, setReportsTo] = useState<string | undefined>(managerHere?.id ?? managers[0]?.id);
  const [error, setError] = useState<string>();
  const needsManager = mode === "existing" ? person?.role === "engineer" : role === "engineer";

  function save() {
    const r = mode === "existing"
      ? person ? assignPerson(user, person.id, [...person.facilityIds, facility.id], person.role === "engineer" ? person.reportsTo ?? reportsTo : person.reportsTo) : { ok: false as const, error: "Choose who to add." }
      : invitePerson(user, { orgId: facility.orgId, name, email, role, facilityIds: [facility.id], reportsTo: role === "engineer" ? reportsTo : undefined });
    if (!r.ok) { setError(r.error); return; }
    say(r.ok && mode === "existing" && person ? { ok: true, message: `${person.name} now works at ${facility.name}.` } : r);
    onClose();
  }

  return <Dialog open onOpenChange={o => { if (!o) onClose(); }}>
    <DialogContent className={styles.peopleDialog} title={`Add people to ${facility.name}`} description="Engineers submit this facility's data; Managers follow its progress.">
      <div className={styles.peopleDialogBody}>
        <SegmentedControl label="Who" value={mode} onValueChange={v => { setMode(v as "existing" | "new"); setError(undefined); }}
          options={[{ value: "existing", label: "Someone already here" }, { value: "new", label: "Invite someone new" }]} fullWidth />

        {mode === "existing" ? candidates.length
          ? <>
            <Select label="Person" value={personId} onValueChange={v => { setPersonId(v); setError(undefined); }}
              options={candidates.map(p => ({ value: p.id, label: `${p.name} · ${ROLE_LABEL[p.role]}${p.status === "invited" ? " (invited)" : ""}` }))} />
            {person ? <p className={styles.muted}>{person.facilityIds.length ? `Also works at ${person.facilityIds.length} other ${person.facilityIds.length === 1 ? "facility" : "facilities"}; that stays.` : "Not at any facility yet."}{person.role === "engineer" && person.reportsTo ? ` Reports to ${managers.find(m => m.id === person.reportsTo)?.name}.` : ""}</p> : null}
          </>
          : <p className={styles.muted}>Every Manager and Engineer in this organisation already works here. Invite someone new.</p>
        : <>
          <div className={styles.twoCol}>
            <Input label="Name" placeholder="Noor Al-Kuwari" value={name} onChange={e => { setName(e.target.value); setError(undefined); }} autoFocus />
            <Input label="Work email" placeholder="noor@qhg.demo" value={email} onChange={e => { setEmail(e.target.value); setError(undefined); }} />
          </div>
          <Select label="Role" value={role} onValueChange={v => { setRole(v as "engineer" | "manager"); setError(undefined); }}
            description={role === "engineer" ? "Submits this facility's data" : "Follows this facility's progress, view only"}
            options={[{ value: "engineer", label: "Engineer" }, { value: "manager", label: "Manager" }]} />
        </>}

        {needsManager && (mode === "new" || (person && !person.reportsTo)) ? managers.length
          ? <Select label="Reports to" description="Every Engineer reports to exactly one Manager" value={reportsTo} onValueChange={setReportsTo} options={managers.map(m => ({ value: m.id, label: m.name }))} />
          : <p className={styles.warnLine}>Add a Manager first: every Engineer reports to one.</p> : null}

        {error ? <p className={styles.error} role="alert">{error}</p> : null}
        <div className={styles.dialogActions}>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={save} disabled={mode === "existing" && !candidates.length}>{mode === "new" ? <><Mail size={14} />Send invitation</> : <><UserPlus size={14} />Add to {facility.name}</>}</Button>
        </div>
      </div>
    </DialogContent>
  </Dialog>;
}
