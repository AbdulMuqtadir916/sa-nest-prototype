"use client";

/*
 * Platform Admin Home: SA-NEST console (IA.md §4). Customers' plans, usage and status. Never organisation data:
 * no emissions, no sources, no people lists.
 * Arc: MetricCard, Alert, Badge, SortableDataTable.
 */
import { planTiers, platformQueue } from "@/mock";
import { useCustomers } from "@/lib/customers";
import { useRequests } from "@/lib/people";
import type { ActionTarget, CustomerOrg, OrgStatus } from "@/types/domain";
import { ActionList, OpenButton } from "./shared";
import styles from "./homes.module.css";
import { Alert, Badge, StatusBadge, type Status, KpiCard, DataTable, type DataColumn, Panel } from "@/components/ui";

const ORG_STATUS: Record<OrgStatus, Status> = { Active: "active", "Awaiting plan": "awaiting-plan", Suspended: "suspended", Expired: "plan-expired" };
type OrgRow = CustomerOrg & Record<string, unknown>;
const columns: DataColumn<OrgRow>[] = [
  { key: "name", label: "Organisation", sortable: true, render: (_, r) => <span className={styles.cellMain}>{r.name}<small>Org Admin: {r.orgAdmin}</small></span> },
  { key: "status", label: "Status", sortable: true, render: v => <StatusBadge status={ORG_STATUS[v as OrgStatus]} /> },
  { key: "plan", label: "Plan", sortable: true },
  { key: "facilities", label: "Facilities used" },
  { key: "people", label: "People" },
  { key: "ends", label: "Plan ends" },
];

export function PlatformAdminHome({ onNavigate }: { onNavigate?: (target: ActionTarget) => void }) {
  const customerOrgs = useCustomers();
  const openRequests = useRequests().filter(r => r.status === "open").length;
  const count = (s: OrgStatus) => customerOrgs.filter(o => o.status === s).length;
  return <>
    <section className={styles.kpis} aria-label="Key numbers">
      <KpiCard label="Customers" value={customerOrgs.length} context={`${count("Active")} active · ${count("Expired")} expired`} />
      <KpiCard label="Awaiting a plan" value={count("Awaiting plan")} change={count("Awaiting plan") ? "Action needed" : undefined} context="Created, plan not applied yet" />
      <KpiCard label="Open requests" value={openRequests} context="Upgrade requests from Org Admins" />
      <KpiCard label="Plan tiers" value={planTiers.length} context={planTiers.map(t => t.name).join(" · ")} />
    </section>

    <Alert tone="info" title="SA-NEST sees plans, usage and status only" className={styles.below}>
      Organisations&rsquo; emissions, sources and people are never visible here.
    </Alert>

    <Panel title="Needs attention" className={styles.below} actions={<Badge tone="warning" size="sm">{platformQueue.length}</Badge>}>
      <ActionList items={platformQueue} onNavigate={onNavigate} />
    </Panel>

    <Panel title="Customers" className={styles.below} actions={<OpenButton label="Open Organisations" onClick={() => onNavigate?.("organisations")} />}>
      <DataTable<OrgRow> rows={customerOrgs as OrgRow[]} columns={columns} rowKey="name" caption="Customer organisations" itemName={{ one: "organisation", other: "organisations" }} />
    </Panel>
  </>;
}
