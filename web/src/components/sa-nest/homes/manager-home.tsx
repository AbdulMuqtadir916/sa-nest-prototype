"use client";

/*
 * Manager Home: my facilities this month (IA.md §5). Only assigned facilities and their people, read-only.
 * Numbers and the missing list are live from the records (lib/analytics.ts); the team list is mock people data.
 */
import { Badge, DataTable, KpiCard, Panel, Progress, StackedBarChart, StatusBadge, type DataColumn } from "@/components/ui";
import { myTeam } from "@/mock";
import { useEmissions } from "@/lib/analytics";
import type { ActionTarget, TeamMember, User } from "@/types/domain";
import { FacilityProgressList, OpenButton } from "./shared";
import styles from "./homes.module.css";

type TeamRow = TeamMember & Record<string, unknown>;
const teamColumns: DataColumn<TeamRow>[] = [
  { key: "name", label: "Person", sortable: true, render: (_, r) => <span className={styles.cellMain}>{r.name}<small>{r.role} · {r.relation}</small></span> },
  { key: "facilities", label: "Facilities" },
  { key: "last", label: "Last activity", sortable: true },
  { key: "status", label: "Status", render: v => <StatusBadge status={v === "Active" ? "active" : v === "Invited" ? "invited" : "deactivated"} /> },
];

export function ManagerHome({ user, period, onNavigate }: { user: User; period: string; onNavigate?: (target: ActionTarget) => void }) {
  const e = useEmissions(user.facilityIds, period);
  const missing = e.byFacility.flatMap(f => f.missing.map(s => ({ source: s.name, code: s.code, facility: f.facility.name, owner: f.facility.engineers[0] ?? "No Engineer", activity: s.type.label })));
  const where = [...new Set(missing.map(m => m.facility))];

  return <>
    <section className={styles.kpis} aria-label="Key numbers">
      <KpiCard label={`${e.periodLabel.split(" ")[0]} emissions`} value={Math.round(e.tonnes * 10) / 10} decimals={1} suffix=" tCO₂e" change={e.monthChange} goodWhen="down" context={`Your ${user.facilityIds.length} facilities, vs last month`} />
      <KpiCard label="Sources submitted" value={e.coverage} suffix="%" context={`${e.done} of ${e.total} at your facilities`}>
        <Progress value={e.coverage} aria-label="Sources submitted" data-remainder="hatch" className={styles.coverage} />
      </KpiCard>
      <KpiCard label="Missing this month" value={missing.length} change={missing.length ? "Needs follow-up" : "None"} context={where.length ? `At ${where.join(" and ")}` : "Everything is in"} />
      <KpiCard label="Your team" value={myTeam.length} context={`${myTeam.filter(t => t.status === "Active").length} active · ${myTeam.filter(t => t.status === "Invited").length} invitation pending`} />
    </section>

    <div className={styles.grid}>
      <Panel title="Emissions at your facilities" actions={<OpenButton label="Open Emissions" onClick={() => onNavigate?.("emissions")} />}>
        <StackedBarChart data={e.series} />
      </Panel>
      <Panel title="Missing this month" actions={<Badge tone="warning" size="sm">{missing.length}</Badge>}>
        {missing.length ? <ul className={styles.todos}>
          {missing.map(m => <li key={m.facility + m.source} className={styles.todo}>
            <div className={styles.todoText}>{m.source}{m.code ? ` · ${m.code}` : ""}<small>{m.facility} · {m.activity}</small></div>
            <span className={styles.owner}>{m.owner}</span>
          </li>)}
        </ul> : <p className={styles.note}>Everything for {e.periodLabel} is in.</p>}
        <p className={styles.note}>You follow progress here; the Engineer submits the data.</p>
      </Panel>
    </div>

    <Panel title={`Your facilities · ${e.periodLabel}`} className={styles.below} actions={<OpenButton label="Open My facilities" onClick={() => onNavigate?.("facilities")} />}>
      <FacilityProgressList items={e.byFacility} />
    </Panel>

    <Panel title="Your team" className={styles.below}>
      <DataTable<TeamRow> rows={myTeam as TeamRow[]} columns={teamColumns} rowKey="name" caption="Your team" itemName={{ one: "person", other: "people" }} />
    </Panel>
  </>;
}
