"use client";

/*
 * Manager Home: my facilities this month (IA.md §5). Only assigned facilities and their people, read-only.
 * Arc: MetricCard, Progress, Badge, SortableDataTable.
 */
import { facilities, managerKpis, managerMonthly, missingAtMyFacilities, myTeam } from "@/mock";
import type { TeamMember, User } from "@/types/domain";
import { FacilityProgressList, OpenButton } from "./shared";
import styles from "./homes.module.css";
import { Badge, StatusBadge, KpiCard, Progress, DataTable, type DataColumn, Panel, StackedBarChart } from "@/components/ui";

type TeamRow = TeamMember & Record<string, unknown>;
const teamColumns: DataColumn<TeamRow>[] = [
  { key: "name", label: "Person", sortable: true, render: (_, r) => <span className={styles.cellMain}>{r.name}<small>{r.role} · {r.relation}</small></span> },
  { key: "facilities", label: "Facilities" },
  { key: "progress", label: "This month" },
  { key: "last", label: "Last activity", sortable: true },
  { key: "status", label: "Status", render: v => <StatusBadge status={v === "Active" ? "active" : v === "Invited" ? "invited" : "deactivated"} /> },
];

export function ManagerHome({ user, period }: { user: User; period: string }) {
  const k = managerKpis;
  const mine = facilities.filter(f => user.facilityIds.includes(f.id));
  const coverage = Math.round((k.sourcesSubmitted / k.sourcesTotal) * 100);
  const month = period.split(" ")[0];
  return <>
    <section className={styles.kpis} aria-label="Key numbers">
      <KpiCard label={`${month} emissions`} value={k.monthTotal} decimals={1} suffix=" tCO₂e" change={k.change} goodWhen="down" context={`Your ${mine.length} facilities, vs last month`} />
      <KpiCard label="Sources submitted" value={coverage} suffix="%" context={`${k.sourcesSubmitted} of ${k.sourcesTotal} at your facilities`}>
        <Progress value={coverage} aria-label="Sources submitted" data-remainder="hatch" className={styles.coverage} />
      </KpiCard>
      <KpiCard label="Missing this month" value={missingAtMyFacilities.length} change={missingAtMyFacilities.length ? "Needs follow-up" : "None"} context="Both at Doha Hotel" />
      <KpiCard label="Your team" value={k.team} context="3 active · 1 invitation pending" />
    </section>

    <div className={styles.grid}>
      <Panel title="Emissions at your facilities" actions={<OpenButton label="Open Emissions" />}>
        <StackedBarChart data={managerMonthly} />
      </Panel>
      <Panel title="Missing this month" actions={<Badge tone="warning" size="sm">{missingAtMyFacilities.length}</Badge>}>
        <ul className={styles.todos}>
          {missingAtMyFacilities.map(m => <li key={m.source + m.facility} className={styles.todo}>
            <div className={styles.todoText}>{m.source}<small>{m.facility} · {m.since}</small></div>
            <span className={styles.owner}>{m.owner}</span>
          </li>)}
        </ul>
        <p className={styles.note}>You follow progress here; the Engineer submits the data.</p>
      </Panel>
    </div>

    <Panel title="Your facilities" className={styles.below} actions={<OpenButton label="Open My facilities" />}>
      <FacilityProgressList items={mine} />
    </Panel>

    <Panel title="Your team" className={styles.below}>
      <DataTable<TeamRow> rows={myTeam as TeamRow[]} columns={teamColumns} rowKey="name" caption="Your team" itemName={{ one: "person", other: "people" }} />
    </Panel>
  </>;
}
