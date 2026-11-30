"use client";

/*
 * SourceCard: one emission source (an asset and what it uses), recognisable at a glance by its picture, with its
 * status this month. The whole card is the button. Not-applicable sources are shown, muted, with their reason.
 */
import { PictureTile, StatusBadge, formatAmount, formatQuantity } from "@/components/ui";
import { activityPicture } from "./activity-picture";
import { tonnesOf, type Source } from "@/lib/sources";
import type { ActivityTypeId } from "@/types/domain";
import styles from "./add-data.module.css";

export function SourceImage({ kind, size = 72, muted = false }: { kind: ActivityTypeId; size?: number; muted?: boolean }) {
  return <PictureTile {...activityPicture(kind)} size={size} muted={muted} />;
}

export function SourceCard({ source, onSelect, compact = false }: { source: Source; onSelect?: () => void; compact?: boolean }) {
  const na = Boolean(source.notApplicable);
  const v = source.current;
  const status = na ? "not-applicable" : v ? "submitted" : "missing";
  const detail = na
    ? source.notApplicable
    : v
      ? v.nothingUsed || v.value === 0 ? "Nothing used this month" : `${formatQuantity(v.value)} ${v.unit} · ${formatAmount(tonnesOf(source), 2)} tCO₂e`
      : `Last month ${formatQuantity(source.lastMonth)} ${source.unit}`;
  const label = `${source.name}. ${source.type.category}. ${status === "missing" ? "Missing, add data" : status === "submitted" ? "Submitted, edit" : "Not applicable"}`;

  return <button type="button" className={styles.card} data-state={status} data-compact={compact || undefined} disabled={na || !onSelect} onClick={onSelect} aria-label={label}>
    <SourceImage kind={source.activityTypeId} size={compact ? 56 : 72} muted={na} />
    <span className={styles.cardBody}>
      <span className={styles.cardTop}>
        <b>{source.name}</b>
        {source.code ? <span className={styles.meter}>{source.code}</span> : null}
      </span>
      <span className={styles.cardCategory}>{source.type.category}</span>
      <span className={styles.cardDetail}>{detail}</span>
    </span>
    <span className={styles.cardEnd}>
      <StatusBadge status={status} label={v && (v.nothingUsed || v.value === 0) ? "Nothing used" : undefined} />
      {/* Inside a button: the plain badge, not the tooltip version. */}
      {v?.basis === "estimated" ? <StatusBadge status="estimated" /> : null}
      {!na && onSelect ? <span className={styles.cardAction}>{v ? "Edit" : "Add"}</span> : null}
    </span>
  </button>;
}
