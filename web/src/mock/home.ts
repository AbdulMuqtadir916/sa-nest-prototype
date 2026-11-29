/* MOCK: what each role's Home shows in its banner, and the Org Admin's "Needs action" list. */
import type { ActionItem, RoleId } from "@/types/domain";

export const homeBanner: Record<RoleId, string> = {
  "platform-admin": "Two customers need attention: one is waiting for its plan, one asked for more facilities.",
  "org-admin": "November data collection is 77% complete. Two facilities still need to submit data.",
  cxo: "November so far: 1,286.4 tCO₂e, based on 77% of sources. Year to date is 4.1% above last year.",
  manager: "Your facilities have submitted 14 of 16 sources for November. Doha Hotel still has 2 missing.",
  engineer: "", // Engineers see their facility and checklist status instead (built from the sources).
};

/** People and plan items for the Org Admin's "Needs action". Data items (missing, estimates) are worked out live. */
export const orgAdminActions: ActionItem[] = [
  { title: "Maria Santos has no facility", detail: "Engineer · reports to Fatima Rahman", action: "Assign", tone: "info", icon: "user", target: "settings" },
  { title: "Hana Saleh's invitation expired", detail: "Manager · Al Wakrah Hotel", action: "Resend", tone: "info", icon: "mail", target: "settings" },
  { title: "Facilities: 3 of 5 used", detail: "Growth plan · ends 1 Mar 2027", action: "View", tone: "success", icon: "plan", target: "settings" },
];
