/*
 * EstimatedBadge: marks a value that was estimated, not read from a bill or meter (PRODUCT.md §5).
 * Always shown next to an estimated value, in tables, cards and totals. The tooltip says what it means.
 */
import { Tooltip } from "@/components/arc/tooltip/tooltip";
import { StatusBadge } from "./status-badge";

export function EstimatedBadge({ basis = "floor area", size = "sm" }: {
  /** What the estimate is based on, in plain words. */
  basis?: string;
  size?: "sm" | "md";
}) {
  return <Tooltip content={`Estimated from ${basis}. Less accurate for audit: replace it with the bill when it arrives.`}>
    <span tabIndex={0}><StatusBadge status="estimated" size={size} /></span>
  </Tooltip>;
}
