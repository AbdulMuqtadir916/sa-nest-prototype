"use client";

/*
 * SA-NEST console (Platform Admin; IA.md §4): Organisations and Requests.
 * Plans, limits, status and requests only: never an organisation's emissions, assets or people.
 */
import { useState } from "react";
import { Check, Mail, Pause, Play, X } from "lucide-react";
import { Alert, Button, DataTable, Dialog, DialogContent, Panel, Select, StatusBadge, Textarea, type DataColumn, type Status } from "@/components/ui";
import { planTiers } from "@/mock";
import { applyPlan, approveRequest, declineRequest, setOrgStatus, useCustomers } from "@/lib/customers";
import { useRequests } from "@/lib/people";
import type { CustomerOrg, OrgStatus, User } from "@/types/domain";
import styles from "./console.module.css";

const ORG_STATUS: Record<OrgStatus, Status> = { Active: "active", "Awaiting plan": "awaiting-plan", Suspended: "suspended", Expired: "plan-expired" };
type OrgRow = CustomerOrg & Record<string, unknown>;
type Say = (r: { ok: true; message: string } | { ok: false; error: string }) => void;

function useNotice() {
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const say: Say = r => setNotice(r.ok ? { text: r.message } : { text: r.error, error: true });
  const el = notice ? <p className={styles.notice} data-error={notice.error || undefined} role="status">{notice.text}</p> : null;
  return { say, el };
}

export function OrganisationsTab({ user }: { user: User }) {
  const customers = useCustomers();
  const { say, el } = useNotice();
  const [planFor, setPlanFor] = useState<CustomerOrg | null>(null);
  const [stopping, setStopping] = useState<CustomerOrg | null>(null);

  const columns: DataColumn<OrgRow>[] = [
    { key: "name", label: "Organisation", sortable: true, render: (_, r) => <span className={styles.cellMain}><b>{r.name}</b><small>Org Admin: {r.orgAdmin}</small></span> },
    { key: "status", label: "Status", sortable: true, render: v => <StatusBadge status={ORG_STATUS[v as OrgStatus]} /> },
    { key: "plan", label: "Plan", sortable: true },
    { key: "facilities", label: "Facilities used" },
    { key: "people", label: "People" },
    { key: "ends", label: "Plan ends" },
    { key: "orgAdmin", label: "", render: (_, r) => <span className={styles.rowActions}>
      <Button variant={r.status === "Awaiting plan" ? "primary" : "ghost"} size="sm" onClick={() => setPlanFor(r)}>{r.status === "Awaiting plan" ? "Apply plan" : "Change plan"}</Button>
      {r.status === "Active" ? <Button variant="ghost" size="sm" onClick={() => setStopping(r)} aria-label={`Stop ${r.name}'s plan`}><Pause size={14} /></Button> : null}
      {r.status === "Suspended" ? <Button variant="ghost" size="sm" onClick={() => say(setOrgStatus(user, r.name, "Active", ""))}><Play size={14} />Restart</Button> : null}
    </span> },
  ];

  return <div className={styles.page}>
    <header className={styles.head}><h2>Organisations</h2><p>{customers.length} customers · plans, limits and status</p></header>
    <Alert tone="info" title="Plans, usage and status only">An organisation&rsquo;s emissions, assets and people are never visible here.</Alert>
    {el}
    <DataTable<OrgRow> rows={customers as OrgRow[]} columns={columns} rowKey="name" caption="Customer organisations" itemName={{ one: "organisation", other: "organisations" }} />
    <Panel title="Plan tiers">
      <ul className={styles.tiers}>{planTiers.map(t => <li key={t.name}><b>{t.name}</b><small>{t.facilities} facilities · {t.orgAdmins} Org Admins · {t.cxos} CXOs · {t.managers} Managers · {t.engineersPerFacility} Engineers per facility</small></li>)}</ul>
    </Panel>
    {planFor ? <PlanDialog user={user} org={planFor} say={say} onClose={() => setPlanFor(null)} /> : null}
    {stopping ? <StopDialog user={user} org={stopping} say={say} onClose={() => setStopping(null)} /> : null}
  </div>;
}

function PlanDialog({ user, org, say, onClose }: { user: User; org: CustomerOrg; say: Say; onClose: () => void }) {
  const [tier, setTier] = useState(planTiers.find(t => org.plan.startsWith(t.name))?.name ?? "Starter");
  const plan = planTiers.find(t => t.name === tier)!;
  const used = Number(org.facilities.split(" of ")[0]) || 0;
  return <Dialog open onOpenChange={o => { if (!o) onClose(); }}>
    <DialogContent title={`${org.status === "Awaiting plan" ? "Apply a plan to" : "Change the plan for"} ${org.name}`} description="It applies straight away. Lowering a limit never deletes anything: they just can't add more.">
      <div className={styles.dialogBody}>
        <Select label="Plan" value={tier} onValueChange={setTier} options={planTiers.map(t => ({ value: t.name, label: `${t.name} · ${t.facilities} facilities` }))} />
        {used > plan.facilities ? <p className={styles.warn}>They use {used} facilities; {plan.name} allows {plan.facilities}. They keep all of them but can&rsquo;t add more.</p> : null}
        <div className={styles.actions}><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="primary" onClick={() => { say(applyPlan(user, org.name, tier)); onClose(); }}>Apply {tier}</Button></div>
      </div>
    </DialogContent>
  </Dialog>;
}

function StopDialog({ user, org, say, onClose }: { user: User; org: CustomerOrg; say: Say; onClose: () => void }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();
  return <Dialog open onOpenChange={o => { if (!o) onClose(); }}>
    <DialogContent title={`Stop ${org.name}'s plan?`} description="Everything becomes read-only for them: they can sign in, view and export. Nothing is deleted.">
      <div className={styles.dialogBody}>
        <Textarea label="Reason (their Org Admins see it)" placeholder="Invoice INV-2214 unpaid for 60 days" value={reason} onChange={e => { setReason(e.target.value); setError(undefined); }} />
        {error ? <p className={styles.error} role="alert">{error}</p> : null}
        <div className={styles.actions}><Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="danger" onClick={() => { const r = setOrgStatus(user, org.name, "Suspended", reason); if (!r.ok) { setError(r.error); return; } say(r); onClose(); }}><Pause size={14} />Stop plan</Button></div>
      </div>
    </DialogContent>
  </Dialog>;
}

export function RequestsTab({ user }: { user: User }) {
  const requests = useRequests();
  const customers = useCustomers();
  const { say, el } = useNotice();
  const open = requests.filter(r => r.status === "open");
  const answered = requests.filter(r => r.status !== "open");
  const awaiting = customers.filter(c => c.status === "Awaiting plan");

  return <div className={styles.page}>
    <header className={styles.head}><h2>Requests</h2><p>Upgrade requests from Org Admins, and first Org Admin invitations</p></header>
    {el}
    <Panel title={`Upgrade requests · ${open.length} open`}>
      {open.length ? <ul className={styles.list}>{open.map(r => <li key={r.id}>
        <span className={styles.cellMain}><b>{r.org}: {r.what}</b><small>&ldquo;{r.why}&rdquo; · {r.by}, {r.on}</small></span>
        <span className={styles.rowActions}>
          <Button variant="ghost" size="sm" onClick={() => say(declineRequest(user, r.id))}><X size={14} />Decline</Button>
          <Button variant="primary" size="sm" onClick={() => say(approveRequest(user, r.id, r.org, r.what))}><Check size={14} />Approve</Button>
        </span>
      </li>)}</ul> : <p className={styles.muted}>No open requests.</p>}
      {answered.length ? <details className={styles.answered}><summary>Answered ({answered.length})</summary>
        <ul className={styles.list}>{answered.map(r => <li key={r.id}><span className={styles.cellMain}><b>{r.org}: {r.what}</b><small>{r.by}, {r.on}</small></span><StatusBadge status={r.status === "approved" ? "active" : "deactivated"} label={r.status === "approved" ? "Approved" : "Declined"} /></li>)}</ul>
      </details> : null}
    </Panel>
    <Panel title="First Org Admin invitations">
      {awaiting.length ? <ul className={styles.list}>{awaiting.map(c => <li key={c.name}>
        <span className={styles.cellMain}><b>{c.orgAdmin.replace(" (invited)", "")}</b><small>{c.name} · invitation pending, expires in 6 days</small></span>
        <Button variant="secondary" size="sm" onClick={() => say({ ok: true, message: `Invitation sent again to ${c.orgAdmin.replace(" (invited)", "")}. It's valid for 14 days.` })}><Mail size={14} />Resend</Button>
      </li>)}</ul> : <p className={styles.muted}>Everyone has accepted.</p>}
    </Panel>
  </div>;
}
