/*
 * Placeholder for a tab that isn't built yet: states what this role will see here (from src/lib/roles.ts),
 * so every role's structure can be reviewed before each screen is designed.
 */
import type { TabDef } from "@/lib/roles";
import styles from "./homes.module.css";
import { Badge, EmptyState, Panel } from "@/components/ui";

export function TabPreview({ tab, roleLabel }: { tab: TabDef; roleLabel: string }) {
  return <Panel title={tab.label} actions={<Badge size="sm" tone="info">Not built yet</Badge>}>
    <EmptyState title={`What a ${roleLabel} will see in ${tab.label}`} description="This tab is planned in IA.md and comes next. Its contents for this role:" />
    <ul className={styles.holds}>
      {(tab.holds ?? []).map(h => <li key={h}>{h}</li>)}
    </ul>
  </Panel>;
}
