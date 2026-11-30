/* MOCK: periods for the selector, today, due date, and saved reports. Emission figures are calculated from records
 * (src/lib/analytics.ts); the KPI and series below are kept only for the design-system demos. Invented values. */
import type { MonthlyEmissions, OrgKpis, PeriodEvent, ReportSnapshot } from "@/types/domain";

/** The current period, the reporting periods to choose from, and "today" for greetings. */
export const today = { label: "Saturday, 28 November 2026", hour: 9 };
import { recordPeriods } from "./records";
/** The last 12 months, newest first, then the financial year so far. */
export const periods = [...recordPeriods.slice(0, 12).map(p => p.label), "FY 2026 (year to date)"];
export const currentPeriod = periods[0];
export const dueDate = "10 Dec";

/** Qatar Hotel Group, organisation-wide (Org Admin, CXO). */
export const orgKpis: OrgKpis = {
  monthTotal: 1286.4,
  sourcesSubmitted: 24,
  sourcesTotal: 31,
  yearToDate: 13902,
  yearChange: "+4.1%",
  scope1Share: 24,
  scope2Share: 76,
};

/** Oldest first. The last month is still being collected (`incomplete`). */
const series = (rows: [string, number, number][]): MonthlyEmissions[] =>
  rows.map(([month, scope1, scope2], i) => ({ month, scope1, scope2, incomplete: i === rows.length - 1 }));

export const orgMonthly = series([["Dec", 290, 880], ["Jan", 300, 905], ["Feb", 310, 940], ["Mar", 318, 965], ["Apr", 322, 990], ["May", 330, 1012], ["Jun", 328, 1005], ["Jul", 312, 960], ["Aug", 300, 930], ["Sep", 292, 905], ["Oct", 288, 898], ["Nov", 306, 980]]);

/** Ahmed's facilities only (Doha Hotel + Lusail Hotel). */
export const managerKpis = { facilities: 2, monthTotal: 789.2, sourcesSubmitted: 14, sourcesTotal: 16, change: "+5.2%", team: 4 };
export const managerMonthly = series([["Dec", 190, 560], ["Jan", 196, 575], ["Feb", 201, 590], ["Mar", 205, 602], ["Apr", 208, 615], ["May", 212, 628], ["Jun", 210, 622], ["Jul", 202, 598], ["Aug", 196, 582], ["Sep", 191, 570], ["Oct", 188, 565], ["Nov", 196, 593]]);

/** Reports saved earlier (figures frozen at the time). New ones are saved from the Reports tab (src/lib/reports.ts). */
export const reports: ReportSnapshot[] = [
  { id: "rep-2026-10", name: "October 2026 inventory", scope: "organisation", orgId: "o1", scopeLabel: "Qatar Hotel Group", periodId: "2026-10", periodLabel: "October 2026", saved: "6 Nov 2026", savedBy: "Omar Haddad", status: "Closed period", tonnes: 166.5, scope1: 11.6, scope2: 65.7, scope3: 89.1, coverage: 100, estimated: 0 },
  { id: "rep-f1-2026-10", name: "Doha Hotel · October 2026", scope: "facility", orgId: "o1", facilityId: "f1", scopeLabel: "Doha Hotel", periodId: "2026-10", periodLabel: "October 2026", saved: "6 Nov 2026", savedBy: "Omar Haddad", status: "Closed period", tonnes: 74.2, scope1: 6.2, scope2: 28.0, scope3: 40.0, coverage: 100, estimated: 0 },
  { id: "rep-2026-09", name: "September 2026 inventory", scope: "organisation", orgId: "o1", scopeLabel: "Qatar Hotel Group", periodId: "2026-09", periodLabel: "September 2026", saved: "5 Oct 2026", savedBy: "Omar Haddad", status: "Closed period", tonnes: 159.8, scope1: 11.3, scope2: 63.1, scope3: 85.5, coverage: 100, estimated: 0 },
];

/** Months closed and reopened before today (the ledger). */
export const periodEvents: PeriodEvent[] = [
  { periodId: "2026-10", action: "closed", by: "Omar Haddad", on: "6 Nov 2026" },
  { periodId: "2026-10", action: "reopened", by: "Omar Haddad", on: "12 Nov 2026", reason: "Lusail generator log corrected" },
  { periodId: "2026-10", action: "closed", by: "Omar Haddad", on: "12 Nov 2026" },
  { periodId: "2026-09", action: "closed", by: "Omar Haddad", on: "5 Oct 2026" },
];
