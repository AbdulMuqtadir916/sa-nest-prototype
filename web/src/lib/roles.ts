/*
 * Role rules: which tabs and navigation each role gets (PRODUCT.md §3–4, IA.md §3).
 * This is app configuration, not data. Demo users live in src/mock/users.ts.
 */
import type { RoleId, User } from "@/types/domain";

export type { RoleId };

export const ROLE_LABEL: Record<RoleId, string> = {
  "platform-admin": "Platform Admin",
  "org-admin": "Org Admin",
  cxo: "CXO",
  manager: "Manager",
  engineer: "Engineer",
};

export interface TabDef {
  value: string;
  label: string;
  icon: "home" | "facilities" | "emissions" | "reports" | "organisations" | "requests" | "collect" | "overview" | "history";
  /** What this tab will hold for this role (shown until the tab is built). */
  holds?: string[];
}

/** The tabs each role gets (IA.md §3, "What each role sees"). The first tab is the default. */
export const ROLE_TABS: Record<RoleId, TabDef[]> = {
  "platform-admin": [
    { value: "home", label: "Home", icon: "home" },
    { value: "organisations", label: "Organisations", icon: "organisations", holds: ["Every customer organisation: status, plan tier, usage against limits, plan end date", "Organisation page: apply or change a plan, override limits, stop or restart a plan, its Org Admins", "Invite the first Org Admin for a new customer"] },
    { value: "requests", label: "Requests", icon: "requests", holds: ["Upgrade requests from Org Admins, with what they need and why", "First Org Admin invitations: pending, expired, resend"] },
  ],
  "org-admin": [
    { value: "home", label: "Home", icon: "home" },
    { value: "orgs", label: "Organisations", icon: "organisations", holds: ["Every organisation you run, and All organisations consolidated", "Open one: its facilities; add organisations (up to 10) and facilities (up to 10 each)"] },
    { value: "emissions", label: "Emissions", icon: "emissions", holds: ["Organisation totals: Scope 1, 2 and 3, by facility and category, trend", "Drill down: category → facility → source → record", "Records table with export"] },
    { value: "reports", label: "Reports", icon: "reports", holds: ["Saved reports for the organisation or one facility, download PDF or CSV", "Periods: close and reopen months, with a readiness check"] },
  ],
  cxo: [
    { value: "home", label: "Home", icon: "home" },
    { value: "orgs", label: "Organisation", icon: "organisations", holds: ["Their organisation: its facilities and people, read-only", "Open a facility: its emissions, assets and people, no edit controls"] },
    { value: "emissions", label: "Emissions", icon: "emissions", holds: ["Organisation totals, Scope 1, 2 and 3, trends and drill-down, read-only", "Export"] },
    { value: "reports", label: "Reports", icon: "reports", holds: ["Organisation and facility reports to view and download", "No period closing (Org Admin only)"] },
  ],
  manager: [
    { value: "home", label: "Home", icon: "home" },
    { value: "facilities", label: "My facilities", icon: "facilities", holds: ["Only the facilities you oversee: Doha Hotel and Lusail Hotel", "Open a facility: progress, assets and who submits what, read-only"] },
    { value: "emissions", label: "Emissions", icon: "emissions", holds: ["Totals for your facilities only, Scope 1, 2 and 3, read-only", "No organisation-wide figures"] },
  ],
  engineer: [
    { value: "collect", label: "Data collection", icon: "collect" },
    { value: "overview", label: "Overview", icon: "overview", holds: ["This facility's emissions this month and year to date", "Trend, and where the emissions come from"] },
    { value: "history", label: "History", icon: "history", holds: ["Everything you've submitted, month by month", "Edit a value: a new version with a reason, the old one kept"] },
    { value: "reports", label: "Reports", icon: "reports", holds: ["This facility's months and saved reports, read-only"] },
  ],
};

/** What the navigation shows each role. */
export const ROLE_NAV: Record<RoleId, { orgSwitcher: boolean; period: boolean; settings: boolean; readOnly: boolean }> = {
  "platform-admin": { orgSwitcher: false, period: false, settings: true, readOnly: false },
  "org-admin": { orgSwitcher: true, period: true, settings: true, readOnly: false },
  cxo: { orgSwitcher: false, period: true, settings: true, readOnly: true },
  manager: { orgSwitcher: false, period: true, settings: false, readOnly: true },
  engineer: { orgSwitcher: false, period: true, settings: false, readOnly: false },
};

/*
 * Permissions (PRODUCT.md §4). One place for "who can do what", so screens never check role names themselves.
 * Organisation-wide ("org") is organisation-level data: ✓ roles only (Org Admin edits, CXO reads).
 */
export type Action =
  | "facility.view"   // see a facility and its data
  | "data.add"        // add or edit activity data: Engineers only, at their own facilities (Needs PO)
  | "asset.add"       // add a vehicle, equipment or meter (Needs PO: Org Admin, and Engineers at their own facilities)
  | "asset.manage"    // archive an asset, mark a category not applicable (Org Admin only)
  | "facility.manage" // add, edit or archive facilities
  | "people.manage";  // invite, assign, change roles

export const ORG_WIDE = "org";

export function can(user: User, action: Action, facilityId?: string): boolean {
  const own = facilityId !== undefined && facilityId !== ORG_WIDE && user.facilityIds.includes(facilityId);
  switch (user.role) {
    case "org-admin":
      // Everything except entering data: only Engineers add data (Needs PO, 30 Nov 2026).
      return action !== "data.add";
    case "cxo":
      return action === "facility.view";
    case "manager":
      return action === "facility.view" && own;
    case "engineer":
      return (action === "facility.view" || action === "data.add" || action === "asset.add") && own;
    default:
      return false; // The Platform Admin never sees organisation data.
  }
}
