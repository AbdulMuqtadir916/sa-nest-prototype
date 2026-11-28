/*
 * StatusBadge: one fixed wording, colour and icon per SA Nest state, so a status reads the same everywhere.
 * Built on Arc Badge. Colour is never the only signal: every status has a label, most have an icon.
 */
import { Calculator, Check, CircleDashed, Clock, Lock, MinusCircle, PenLine, UserX, XCircle } from "lucide-react";
import { Badge, type BadgeTone } from "@/components/arc/badge/badge";

export type Status =
  | "submitted" | "missing" | "not-applicable" | "revised" | "estimated" // data
  | "open" | "closed"                                                // periods
  | "active" | "invited" | "expired" | "deactivated"                 // people
  | "awaiting-plan" | "suspended" | "plan-expired";                  // organisations

const STATUS: Record<Status, { label: string; tone: BadgeTone; icon?: React.ReactNode; dot?: boolean }> = {
  submitted: { label: "Submitted", tone: "success", icon: <Check size={12} /> },
  missing: { label: "Missing", tone: "warning", icon: <CircleDashed size={12} /> },
  "not-applicable": { label: "Not applicable", tone: "neutral", icon: <MinusCircle size={12} /> },
  revised: { label: "Revised", tone: "info", icon: <PenLine size={12} /> },
  estimated: { label: "Estimated", tone: "warning", icon: <Calculator size={12} /> },
  open: { label: "Open", tone: "success", dot: true },
  closed: { label: "Closed", tone: "neutral", icon: <Lock size={12} /> },
  active: { label: "Active", tone: "success", dot: true },
  invited: { label: "Invited", tone: "info", icon: <Clock size={12} /> },
  expired: { label: "Invitation expired", tone: "warning", icon: <XCircle size={12} /> },
  deactivated: { label: "Deactivated", tone: "neutral", icon: <UserX size={12} /> },
  "awaiting-plan": { label: "Awaiting plan", tone: "info", icon: <Clock size={12} /> },
  suspended: { label: "Suspended", tone: "warning", icon: <Lock size={12} /> },
  "plan-expired": { label: "Plan ended", tone: "neutral", icon: <Lock size={12} /> },
};

export const STATUSES = Object.keys(STATUS) as Status[];

export function StatusBadge({ status, label, size = "sm" }: { status: Status; /** Override the wording (rarely). */ label?: string; size?: "sm" | "md" }) {
  const s = STATUS[status];
  return <Badge tone={s.tone} size={size} icon={s.icon} dot={!s.icon && s.dot}>{label ?? s.label}</Badge>;
}
