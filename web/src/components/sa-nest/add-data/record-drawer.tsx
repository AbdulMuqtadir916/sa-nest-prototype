"use client";

/*
 * RecordDrawer: one record (an asset in one month) and every version of it, newest first (PRODUCT.md §5 "Data").
 * Who entered it, what changed and why, the evidence, and whether it was estimated. Opened from "Data already added".
 * Editing is offered only in the open month, to people who can add data; it adds a version, never overwrites.
 */
import { FileText, Lock } from "lucide-react";
import { Button, Drawer, DrawerContent, EmissionValue, EstimatedBadge, StatusBadge, Timeline, formatAmount, type TimelineEvent } from "@/components/ui";
import { periodLabel } from "@/mock";
import { usePeriods } from "@/lib/periods";
import { currentVersion } from "@/lib/records";
import { factorFor, tonnesOf, type Source } from "@/lib/sources";
import type { ActivityRecord, RecordVersion } from "@/types/domain";
import { SourceImage } from "./source-card";
import styles from "./add-data.module.css";

/** Reference time for "today" in the timeline, read once (the prototype has no ticking clock). */
const NOW = Date.now();

const amountOf = (v: RecordVersion) => (v.nothingUsed || v.value === 0 ? "nothing used" : `${formatAmount(v.value, 0)} ${v.unit}`);

function titleOf(v: RecordVersion, previous?: RecordVersion) {
  if (!previous) return v.basis === "estimated" ? `estimated ${amountOf(v)}` : v.nothingUsed ? "recorded nothing used" : `submitted ${amountOf(v)}`;
  if (previous.basis === "estimated" && v.basis === "actual") return `replaced the estimate with ${amountOf(v)}`;
  return `revised to ${amountOf(v)}${previous.unit !== v.unit ? ` (was in ${previous.unit})` : ""}`;
}

export function RecordDrawer({ record, source, open, onOpenChange, canEdit, onEdit }: {
  record: ActivityRecord; source: Source; open: boolean; onOpenChange: (open: boolean) => void;
  /** This person may add data here and the month is open. */
  canEdit: boolean;
  onEdit: () => void;
}) {
  const v = currentVersion(record);
  const period = usePeriods().find(p => p.id === record.period);
  const events: TimelineEvent[] = record.versions.map((version, i) => ({
    id: `${record.id}-v${i + 1}`,
    at: version.at ?? (Date.parse(`${version.on} 12:00 GMT+0300`) || NOW),
    actor: version.by,
    title: titleOf(version, record.versions[i - 1]),
    meta: [version.reason ? `Why: ${version.reason}` : undefined, version.evidence ? `Evidence: ${version.evidence}` : version.basis === "estimated" ? "No evidence: estimate" : "No evidence", `Version ${i + 1}`].filter(Boolean).join(" · "),
    detail: version.note ? <p className={styles.drawerNote}>{version.note}</p> : undefined,
    tone: i === 0 ? "success" : "neutral",
  }));

  return <Drawer open={open} onOpenChange={onOpenChange}>
    <DrawerContent title={source.name} description={`${source.type.label} · ${periodLabel(record.period)}`} side="right">
      <div className={styles.drawerBody}>
        <div className={styles.drawerHead}>
          <SourceImage kind={source.activityTypeId} size={56} />
          <div>
            <span className={styles.drawerMeta}>{[source.code, source.type.category].filter(Boolean).join(" · ")}</span>
            <div className={styles.drawerBadges}>
              <StatusBadge status={period?.closed ? "closed" : "submitted"} />
              {v.basis === "estimated" ? <EstimatedBadge /> : null}
              {record.versions.length > 1 ? <StatusBadge status="revised" /> : null}
            </div>
          </div>
        </div>

        <div className={styles.drawerValue}>
          <span className="num">{v.nothingUsed || v.value === 0 ? "Nothing used" : `${formatAmount(v.value, 0)} ${v.unit}`}</span>
          <EmissionValue value={tonnesOf(source, v)} decimals={2} size="md" basis={`${formatAmount(v.value, 0)} ${v.unit} × ${factorFor(source, v.unit)} kgCO₂e per ${v.unit} ÷ 1,000`} />
        </div>

        <dl className={styles.drawerFacts}>
          <div><dt>Entered by</dt><dd>{record.versions[0].by}, {record.versions[0].on}</dd></div>
          {record.versions.length > 1 ? <div><dt>Last changed</dt><dd>{v.by}, {v.on}</dd></div> : null}
          <div><dt>Evidence</dt><dd>{v.evidence ? <span className={styles.evidence}><FileText size={13} aria-hidden="true" />{v.evidence}</span> : <span className={styles.noEvidence}>None</span>}</dd></div>
          <div><dt>Versions</dt><dd>{record.versions.length}, all kept</dd></div>
        </dl>

        <h4 className={styles.drawerSection}>History</h4>
        <Timeline label={`${source.name}, ${periodLabel(record.period)}, versions`} events={events} now={NOW} timeZone="Asia/Qatar" locale="en-GB" />

        {canEdit
          ? <Button variant="primary" onClick={onEdit}>Edit (adds a new version)</Button>
          : period?.closed ? <p className={styles.drawerLocked}><Lock size={14} aria-hidden="true" />{period.label} is closed. Only an Org Admin can reopen it.</p> : null}
      </div>
    </DrawerContent>
  </Drawer>;
}
