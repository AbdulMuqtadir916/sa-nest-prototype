/* MOCK: emissions figures, monthly series and saved reports. Invented demo values, not real results. */
import type { MonthlyEmissions, OrgKpis, ReportSnapshot } from "@/types/domain";

/** The current period, the reporting periods to choose from, and "today" for greetings. */
export const today = { label: "Saturday, 28 November 2026", hour: 9 };
export const periods = ["November 2026", "October 2026", "September 2026", "FY 2026 (year to date)"];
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

export const reports: ReportSnapshot[] = [
  { name: "October 2026 inventory", scope: "Organisation", saved: "4 Nov 2026", status: "Closed period" },
  { name: "Q3 2026 inventory", scope: "Organisation", saved: "12 Oct 2026", status: "Closed period" },
  { name: "Doha Hotel · October 2026", scope: "Facility", saved: "4 Nov 2026", status: "Closed period" },
];
