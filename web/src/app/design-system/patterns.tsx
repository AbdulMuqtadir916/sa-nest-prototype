"use client";

/* Patterns: how components combine to follow SA Nest's product rules (PRODUCT.md §5, DESIGN.md §7). */
import { Button, EmissionValue, LimitMeter, StatusBadge, Tooltip } from "@/components/ui";
import { Demo, DocSection } from "./doc-ui";
import styles from "./ds.module.css";

const WORDS = [
  ["Save", "Submit data successfully"],
  ["Invitation sent", "Your invitation was sent successfully!"],
  ["Enter an area of 0 or more", "Error: invalid input"],
  ["Nothing used this month", "N/A (0)"],
  ["Request more", "Upgrade now!!"],
];

export function Patterns() {
  return <>
    <DocSection id="missing" title="Missing is not zero" lead="A source with no data is Missing: hatched, amber, never counted as 0. Zero is something a person states on purpose.">
      <Demo name="Three different states" source="sa-nest" wide>
        <div className={styles.patternRows}>
          <div className={styles.patternRow}><span>District cooling</span><EmissionValue value={null} size="sm" /><StatusBadge status="missing" /></div>
          <div className={styles.patternRow}><span>Kitchen LPG</span><EmissionValue value={0} unit="kg" decimals={0} size="sm" /><StatusBadge status="submitted" label="Nothing used" /></div>
          <div className={styles.patternRow}><span>Mobile combustion</span><span className={styles.muted}>No vehicles at this site</span><StatusBadge status="not-applicable" /></div>
        </div>
      </Demo>
    </DocSection>

    <DocSection id="numbers" title="Numbers and units" lead="Thousands separators, one decimal for tonnes, the unit beside the number, and what the number is based on.">
      <Demo name="Do and don't" source="sa-nest" wide notes={{ do: ["1,286.4 tCO₂e · based on 24 of 31 sources", "50,000 kWh (unit from the source)", "+4.1% in amber when emissions rise"], dont: ["1286.4", "1,286.43 t", "0 for missing data", "A rise in emissions shown in green"] }}>
        <div className={styles.stack}><EmissionValue value={1286.4} size="lg" basis="Based on 24 of 31 sources" /></div>
      </Demo>
    </DocSection>

    <DocSection id="blocked" title="Blocked, not broken" lead="When something can't be done, say why before the click and offer the next step. Never fail after the click.">
      <Demo name="Plan limit at the point of action" source="sa-nest">
        <div className={styles.stack}>
          <Tooltip content="Facilities 5 of 5. Request more to add another."><Button variant="primary" aria-disabled="true">Add facility · 5 of 5</Button></Tooltip>
          <LimitMeter label="Facilities" used={5} limit={5} />
        </div>
      </Demo>
      <Demo name="Read-only by role" source="sa-nest" notes={{ do: ["CXOs and Managers see the same page without edit controls", "A small \"View only\" badge in the banner"], dont: ["Greyed-out buttons everywhere"] }}>
        <div className={styles.stack}><span className={styles.viewOnly}>View only</span><EmissionValue value={412.6} basis="Doha Hotel · November" /></div>
      </Demo>
    </DocSection>

    <DocSection id="writing" title="Writing" lead="Plain, specific, verb first. Name things the way people know them: electricity bill, not purchased-electricity record.">
      <div className={styles.wordTable} role="table" aria-label="Wording examples">
        <div role="row" className={styles.wordHead}><span role="columnheader">Write</span><span role="columnheader">Not</span></div>
        {WORDS.map(([good, bad]) => <div role="row" key={good} className={styles.wordRow}><span role="cell">{good}</span><span role="cell">{bad}</span></div>)}
      </div>
    </DocSection>
  </>;
}
