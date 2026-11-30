"use client";

/*
 * Settings (Org Admin; IA.md §3): People · Facilities · Plan. Everything here goes through lib/people.ts, which enforces
 * the rules (one Manager per Engineer, one active Org Admin at least, plan limits block adding and never delete).
 * Other organisation roles see a short note instead: only the Org Admin manages these.
 */
import { useState } from "react";
import { Archive, ArchiveRestore, Mail, Plus, UserCheck, UserCog, UserX } from "lucide-react";
import {
  Button, Checkbox, DataTable, Dialog, DialogContent, Input, LimitMeter, Panel, ReadOnlyNotice, Select, StatusBadge, Tabs, TabsContent, TabsList, TabsTrigger, Textarea, type DataColumn,
} from "@/components/ui";
import {
  PLAN, addFacility, assignPerson, getFacilities, invitePerson, requestUpgrade, resendInvite, setFacilityArchived, setPersonStatus, usageOf, useFacilities, usePeople, useRequests,
} from "@/lib/people";
import { ORG_WIDE, ROLE_LABEL, can } from "@/lib/roles";
import { ALL_ORGS, LIMITS, useOrgScope, useOrganisations } from "@/lib/organisations";
import type { Facility, Organisation, Person, User } from "@/types/domain";
import styles from "./settings.module.css";

type PersonRow = Person & Record<string, unknown>;
const STATUS = { active: "active", invited: "invited", expired: "expired", deactivated: "deactivated" } as const;
const ROLES: Person["role"][] = ["org-admin", "cxo", "manager", "engineer"];

export function SettingsPage({ user }: { user: User }) {
  // Settings are per organisation: the one chosen in the top bar (the first one while "All organisations" is shown).
  const scope = useOrgScope();
  const orgs = useOrganisations();
  const org = orgs.find(o => o.id === scope) ?? orgs[0];
  const people = usePeople().filter(p => p.orgId === org.id || p.id === user.id);
  const facilities = useFacilities().filter(f => f.orgId === org.id);
  const [tab, setTab] = useState("people");
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const say = (r: { ok: true; message: string } | { ok: false; error: string }) => setNotice(r.ok ? { text: r.message } : { text: r.error, error: true });

  if (!can(user, "people.manage")) return <ReadOnlyNotice reason="view-only">People, facilities and the plan are managed by your Org Admin.</ReadOnlyNotice>;

  return <div className={styles.page}>
    <header className={styles.head}>
      <h2>Settings</h2>
      <p>{org.name} · {PLAN.name} plan{scope === ALL_ORGS ? " · choose another organisation in the top bar to manage it" : ""}</p>
    </header>
    {notice ? <p className={styles.notice} data-error={notice.error || undefined} role="status">{notice.text}</p> : null}
    <Tabs value={tab} onValueChange={v => { setTab(v); setNotice(undefined); }}>
      <TabsList aria-label="Settings sections">
        <TabsTrigger value="people">People</TabsTrigger>
        <TabsTrigger value="facilities">Facilities</TabsTrigger>
        <TabsTrigger value="plan">Plan</TabsTrigger>
      </TabsList>
      <TabsContent value="people"><PeopleTab user={user} orgId={org.id} people={people} facilities={facilities} say={say} /></TabsContent>
      <TabsContent value="facilities"><FacilitiesSettings user={user} org={org} facilities={facilities} people={people} say={say} /></TabsContent>
      <TabsContent value="plan"><PlanTab user={user} org={org} people={people} facilities={facilities} say={say} /></TabsContent>
    </Tabs>
  </div>;
}

type Say = (r: { ok: true; message: string } | { ok: false; error: string }) => void;
const siteName = (id: string) => getFacilities().find(f => f.id === id)?.name ?? id;
const sites = (fs: Facility[]) => fs.filter(f => !f.archived && f.id !== ORG_WIDE);

function PeopleTab({ user, orgId, people, facilities, say }: { user: User; orgId: string; people: Person[]; facilities: Facility[]; say: Say }) {
  const [inviting, setInviting] = useState(false);
  const [assigning, setAssigning] = useState<Person | null>(null);
  const [deactivating, setDeactivating] = useState<Person | null>(null);
  const [role, setRole] = useState("all");
  const rows = people.filter(p => role === "all" || p.role === role) as PersonRow[];
  const managerName = (id?: string) => people.find(p => p.id === id)?.name;

  const columns: DataColumn<PersonRow>[] = [
    { key: "name", label: "Person", sortable: true, render: (_, p) => <span className={styles.cellMain}><b>{p.name}</b><small>{p.email}</small></span> },
    { key: "role", label: "Role", sortable: true, render: (_, p) => ROLE_LABEL[p.role] },
    { key: "facilityIds", label: "Facilities", render: (_, p) => p.role === "manager" || p.role === "engineer" ? (p.facilityIds.length ? p.facilityIds.map(siteName).join(", ") : <span className={styles.warnText}>None yet</span>) : <span className={styles.muted}>All (organisation)</span> },
    { key: "reportsTo", label: "Reports to", render: (_, p) => p.role === "engineer" ? managerName(p.reportsTo) ?? <span className={styles.warnText}>No Manager</span> : <span className={styles.muted}>—</span> },
    { key: "status", label: "Status", render: (_, p) => <span className={styles.cellMain}><StatusBadge status={STATUS[p.status]} /><small>{p.status === "invited" || p.status === "expired" ? `Invited ${p.since}` : `Since ${p.since}`}</small></span> },
    { key: "id", label: "", render: (_, p) => <span className={styles.rowActions}>
      {(p.role === "manager" || p.role === "engineer") && p.status !== "deactivated" ? <Button variant="ghost" size="sm" onClick={() => setAssigning(p)}><UserCog size={14} />Assign</Button> : null}
      {p.status === "invited" || p.status === "expired" ? <Button variant="ghost" size="sm" onClick={() => say(resendInvite(user, p.id))}><Mail size={14} />Resend</Button> : null}
      {p.status === "deactivated"
        ? <Button variant="ghost" size="sm" onClick={() => say(setPersonStatus(user, p.id, "active"))}><UserCheck size={14} />Reactivate</Button>
        : p.id !== user.id ? <Button variant="ghost" size="sm" onClick={() => setDeactivating(p)} aria-label={`Deactivate ${p.name}`}><UserX size={14} /></Button> : null}
    </span> },
  ];

  return <div className={styles.section}>
    <div className={styles.sectionHead}>
      <div className={styles.filter}><Select label="Role" value={role} onValueChange={setRole} options={[{ value: "all", label: "Everyone" }, ...ROLES.map(r => ({ value: r, label: `${ROLE_LABEL[r]}s` }))]} /></div>
      <Button variant="primary" onClick={() => setInviting(true)}><Plus size={15} />Invite someone</Button>
    </div>
    <DataTable<PersonRow> rows={rows} columns={columns} rowKey="id" caption="People" itemName={{ one: "person", other: "people" }} />
    {inviting ? <InviteDialog user={user} orgId={orgId} people={people} facilities={facilities} say={say} onClose={() => setInviting(false)} /> : null}
    {assigning ? <AssignDialog user={user} person={assigning} people={people} facilities={facilities} say={say} onClose={() => setAssigning(null)} /> : null}
    {deactivating ? <DeactivateDialog user={user} person={deactivating} people={people} say={say} onClose={() => setDeactivating(null)} /> : null}
  </div>;
}

function FacilityChecks({ facilities, value, onChange }: { facilities: Facility[]; value: string[]; onChange: (ids: string[]) => void }) {
  return <fieldset className={styles.checks}>
    <legend>Facilities</legend>
    {sites(facilities).map(f => <Checkbox key={f.id} label={f.name} description={`${f.type} · ${f.city}`} checked={value.includes(f.id)}
      onCheckedChange={v => onChange(v === true ? [...value, f.id] : value.filter(x => x !== f.id))} />)}
  </fieldset>;
}

function InviteDialog({ user, orgId, people, facilities, say, onClose }: { user: User; orgId: string; people: Person[]; facilities: Facility[]; say: Say; onClose: () => void }) {
  const [name, setName] = useState(""); const [email, setEmail] = useState("");
  const [role, setRole] = useState<Person["role"]>("engineer");
  const [facilityIds, setFacilityIds] = useState<string[]>([]);
  const managers = people.filter(p => p.role === "manager" && p.status !== "deactivated");
  const [reportsTo, setReportsTo] = useState<string | undefined>(managers[0]?.id);
  const [error, setError] = useState<string>();
  function send() {
    const r = invitePerson(user, { orgId, name, email, role, facilityIds, reportsTo });
    if (!r.ok) { setError(r.error); return; }
    say(r); onClose();
  }
  return <Dialog open onOpenChange={o => { if (!o) onClose(); }}>
    <DialogContent className={styles.dialog} title="Invite someone" description="They get an email to join Qatar Hotel Group. Pending invitations count toward your plan.">
      <div className={styles.dialogBody}>
        <div className={styles.twoCol}>
          <Input label="Name" placeholder="Noor Al-Kuwari" value={name} onChange={e => { setName(e.target.value); setError(undefined); }} autoFocus />
          <Input label="Work email" placeholder="noor@qhg.demo" value={email} onChange={e => { setEmail(e.target.value); setError(undefined); }} />
        </div>
        <Select label="Role" value={role} onValueChange={v => { setRole(v as Person["role"]); setError(undefined); }} description={role === "engineer" ? "Submits data for their facilities" : role === "manager" ? "Follows progress at their facilities, view only" : role === "cxo" ? "Sees the whole organisation, view only, plus reports" : "Runs the organisation: people, facilities, data, periods"}
          options={ROLES.map(r => ({ value: r, label: ROLE_LABEL[r] }))} />
        {role === "engineer" || role === "manager" ? <FacilityChecks facilities={facilities} value={facilityIds} onChange={setFacilityIds} /> : null}
        {role === "engineer" ? <Select label="Reports to" description="Every Engineer reports to exactly one Manager" value={reportsTo} onValueChange={setReportsTo} options={managers.map(m => ({ value: m.id, label: m.name }))} /> : null}
        {error ? <p className={styles.error} role="alert">{error}</p> : null}
        <div className={styles.actions}><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="primary" onClick={send}><Mail size={14} />Send invitation</Button></div>
      </div>
    </DialogContent>
  </Dialog>;
}

function AssignDialog({ user, person, people, facilities, say, onClose }: { user: User; person: Person; people: Person[]; facilities: Facility[]; say: Say; onClose: () => void }) {
  const [facilityIds, setFacilityIds] = useState(person.facilityIds);
  const managers = people.filter(p => p.role === "manager" && p.status !== "deactivated" && p.id !== person.id);
  const [reportsTo, setReportsTo] = useState<string | undefined>(person.reportsTo ?? managers[0]?.id);
  const [error, setError] = useState<string>();
  function save() {
    const r = assignPerson(user, person.id, facilityIds, reportsTo);
    if (!r.ok) { setError(r.error); return; }
    say(r); onClose();
  }
  return <Dialog open onOpenChange={o => { if (!o) onClose(); }}>
    <DialogContent className={styles.dialog} title={`Assign ${person.name}`} description={`${ROLE_LABEL[person.role]} · ${person.role === "engineer" ? "submits data for these facilities" : "follows these facilities"}`}>
      <div className={styles.dialogBody}>
        <FacilityChecks facilities={facilities} value={facilityIds} onChange={ids => { setFacilityIds(ids); setError(undefined); }} />
        {person.role === "engineer" ? <Select label="Reports to" value={reportsTo} onValueChange={setReportsTo} options={managers.map(m => ({ value: m.id, label: m.name }))} /> : null}
        {error ? <p className={styles.error} role="alert">{error}</p> : null}
        <div className={styles.actions}><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save}>Save</Button></div>
      </div>
    </DialogContent>
  </Dialog>;
}

function DeactivateDialog({ user, person, people, say, onClose }: { user: User; person: Person; people: Person[]; say: Say; onClose: () => void }) {
  const reports = people.filter(p => p.reportsTo === person.id && p.status !== "deactivated");
  const others = people.filter(p => p.role === "manager" && p.status === "active" && p.id !== person.id);
  const [reassignTo, setReassignTo] = useState<string | undefined>(others[0]?.id);
  const [error, setError] = useState<string>();
  function confirm() {
    const r = setPersonStatus(user, person.id, "deactivated", reports.length ? reassignTo : undefined);
    if (!r.ok) { setError(r.error); return; }
    say(r); onClose();
  }
  return <Dialog open onOpenChange={o => { if (!o) onClose(); }}>
    <DialogContent title={`Deactivate ${person.name}?`} description="They can't sign in any more. Nothing is deleted: what they entered and its history stay. You can reactivate them later.">
      <div className={styles.dialogBody}>
        {reports.length ? <Select label={`${reports.map(r => r.name).join(", ")} will report to`} value={reassignTo} onValueChange={setReassignTo} options={others.map(m => ({ value: m.id, label: m.name }))} /> : null}
        {error ? <p className={styles.error} role="alert">{error}</p> : null}
        <div className={styles.actions}><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="danger" onClick={confirm}><UserX size={14} />Deactivate</Button></div>
      </div>
    </DialogContent>
  </Dialog>;
}

function FacilitiesSettings({ user, org, facilities, people, say }: { user: User; org: Organisation; facilities: Facility[]; people: Person[]; say: Say }) {
  const [adding, setAdding] = useState(false);
  const used = sites(facilities).length;
  return <div className={styles.section}>
    <div className={styles.limitRow}><LimitMeter label={`Facilities in ${org.name}`} used={used} limit={LIMITS.facilitiesPerOrganisation} onRequestMore={() => say({ ok: false, error: `An organisation can have up to ${LIMITS.facilitiesPerOrganisation} facilities. Archive one, or ask SA-NEST.` })} /></div>
    <div className={styles.sectionHead}>
      <p className={styles.muted}>Organisation-wide (the fleet) isn&rsquo;t a facility and doesn&rsquo;t count toward the limit.</p>
      <Button variant="primary" onClick={() => setAdding(true)} disabled={used >= LIMITS.facilitiesPerOrganisation}><Plus size={15} />Add facility</Button>
    </div>
    <ul className={styles.siteList}>
      {facilities.filter(f => f.id !== ORG_WIDE).map(f => <li key={f.id} data-archived={f.archived || undefined}>
        <span className={styles.cellMain}><b>{f.name}</b><small>{f.type} · {[f.address, f.city].filter(Boolean).join(", ")}{f.areaM2 ? ` · ${f.areaM2.toLocaleString("en-US")} m²` : ""}</small></span>
        <span className={styles.cellMain}><small>Managers</small>{f.managers.join(", ") || <span className={styles.warnText}>None</span>}</span>
        <span className={styles.cellMain}><small>Engineers</small>{f.engineers.join(", ") || <span className={styles.warnText}>None: assign one so data can be added</span>}</span>
        {f.archived ? <StatusBadge status="deactivated" label="Archived" /> : <StatusBadge status="active" />}
        <Button variant="ghost" size="sm" onClick={() => say(setFacilityArchived(user, f.id, !f.archived))}>{f.archived ? <><ArchiveRestore size={14} />Restore</> : <><Archive size={14} />Archive</>}</Button>
      </li>)}
    </ul>
    {adding ? <AddFacilityDialog user={user} org={org} say={say} onClose={() => setAdding(false)} /> : null}
    <p className={styles.muted}>{people.filter(p => p.status !== "deactivated").length} people are assigned across these facilities; change who works where in People.</p>
  </div>;
}

/** Add a facility to one organisation (Settings › Facilities and the Organisations tab). */
export function AddFacilityDialog({ user, org, say, onClose }: { user: User; org: Organisation; say: Say; onClose: () => void }) {
  const [name, setName] = useState(""); const [type, setType] = useState("Hotel");
  const [address, setAddress] = useState(""); const [city, setCity] = useState("Doha"); const [area, setArea] = useState("");
  const [error, setError] = useState<string>();
  function save() {
    const r = addFacility(user, { orgId: org.id, name, type, address, city, areaM2: Number(area.replace(/,/g, "")) || 0 });
    if (!r.ok) { setError(r.error); return; }
    say(r); onClose();
  }
  return <Dialog open onOpenChange={o => { if (!o) onClose(); }}>
    <DialogContent className={styles.dialog} title={`Add a facility to ${org.name}`} description="A site where activity data is recorded. Floor area makes electricity estimates and intensity possible.">
      <div className={styles.dialogBody}>
        <div className={styles.twoCol}>
          <Input label="Name" placeholder="The Pearl Hotel" value={name} onChange={e => { setName(e.target.value); setError(undefined); }} autoFocus />
          <Select label="Type" value={type} onValueChange={setType} options={["Hotel", "Hospital", "Clinic", "Office", "Mall", "Warehouse", "Factory", "School"].map(t => ({ value: t, label: t }))} />
          <Input label="Address" placeholder="Porto Arabia, The Pearl" value={address} onChange={e => setAddress(e.target.value)} />
          <Input label="City" value={city} onChange={e => setCity(e.target.value)} />
          <Input label="Floor area (m²)" inputMode="numeric" placeholder="16,000" value={area} onChange={e => setArea(e.target.value)} />
        </div>
        {error ? <p className={styles.error} role="alert">{error}</p> : null}
        <div className={styles.actions}><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save}><Plus size={14} />Add facility</Button></div>
      </div>
    </DialogContent>
  </Dialog>;
}

function PlanTab({ user, org, people, facilities, say }: { user: User; org: Organisation; people: Person[]; facilities: Facility[]; say: Say }) {
  const usage = usageOf(people, facilities, org.id);
  const requests = useRequests().filter(r => r.org === org.name);
  const [asking, setAsking] = useState<string | null>(null);
  const [why, setWhy] = useState("");
  const [error, setError] = useState<string>();
  return <div className={styles.section}>
    <Panel title={`${PLAN.name} plan · ends 1 Mar 2027`}>
      <div className={styles.limits}>
        {usage.map(u => <LimitMeter key={u.label} label={u.label} used={u.used} limit={u.limit} onRequestMore={() => setAsking(u.label)} />)}
      </div>
      <div className={styles.sectionHead}><p className={styles.muted}>At a limit, adding is paused and nothing is removed. SA-NEST answers requests.</p><Button variant="secondary" onClick={() => setAsking("More capacity")}>Request a change</Button></div>
    </Panel>
    {requests.length ? <Panel title="Your requests">
      <ul className={styles.siteList}>{requests.map(r => <li key={r.id}><span className={styles.cellMain}><b>{r.what}</b><small>{r.why} · {r.by}, {r.on}</small></span><StatusBadge status={r.status === "open" ? "invited" : r.status === "approved" ? "active" : "deactivated"} label={r.status === "open" ? "Waiting for SA-NEST" : r.status === "approved" ? "Approved" : "Declined"} /></li>)}</ul>
    </Panel> : null}
    {asking ? <Dialog open onOpenChange={o => { if (!o) setAsking(null); }}>
      <DialogContent title="Request a plan change" description={`About: ${asking}. SA-NEST reviews it and you're notified; nothing changes until then.`}>
        <div className={styles.dialogBody}>
          <Textarea label="What do you need, and why?" placeholder="Two more facilities: we open The Pearl Hotel in March" value={why} onChange={e => { setWhy(e.target.value); setError(undefined); }} />
          {error ? <p className={styles.error} role="alert">{error}</p> : null}
          <div className={styles.actions}><Button variant="ghost" onClick={() => setAsking(null)}>Cancel</Button>
            <Button variant="primary" onClick={() => { const r = requestUpgrade(user, asking, why); if (!r.ok) { setError(r.error); return; } say(r); setAsking(null); setWhy(""); }}>Send request</Button></div>
        </div>
      </DialogContent>
    </Dialog> : null}
  </div>;
}
