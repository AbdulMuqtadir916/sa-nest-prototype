"use client";

/* Components, part 2: navigation, data display, progress, feedback, overlays and layout. */
import { useState } from "react";
import {
  Alert, AvatarGroup, Avatar, Breadcrumb, Button, CompletenessMeter, DataTable, Dialog, DialogContent, DialogTrigger, Drawer, DrawerContent,
  DrawerTrigger, EmissionValue, EmptyState, FilterToolbar, KpiCard, LimitMeter, OnboardingChecklist, Pagination, Panel, Popover, PopoverContent,
  PopoverTrigger, Progress, FullViewModal, ReadOnlyNotice, ScopeSplit, Skeleton, StackedBarChart, StatusBadge, Stepper, Tabs, TabsContent, TabsList, TabsTrigger,
  Timeline, Toast, Tooltip, type DataColumn, type FilterChip,
} from "@/components/ui";
import { facilities, myTeam, orgMonthly } from "@/mock";
import type { TeamMember } from "@/types/domain";
import { Caption, Demo, DocSection, Row } from "./doc-ui";
import styles from "./ds.module.css";

type TeamRow = TeamMember & Record<string, unknown>;
const teamColumns: DataColumn<TeamRow>[] = [
  { key: "name", label: "Person", sortable: true },
  { key: "role", label: "Role", sortable: true },
  { key: "facilities", label: "Facilities" },
  { key: "status", label: "Status", render: v => <StatusBadge status={v === "Active" ? "active" : "invited"} /> },
];

const NOW = Date.UTC(2026, 10, 28, 9, 0);

export function ComponentsDisplay() {
  const [tabA, setTabA] = useState("home");
  const [tabB, setTabB] = useState("collect");
  const [page, setPage] = useState(2);
  const [toast, setToast] = useState(false);
  const [fullView, setFullView] = useState(false);
  const [filters, setFilters] = useState<FilterChip[]>([{ id: "status", label: "Status", value: "Missing" }]);

  return <>
    <DocSection id="navigation" title="Navigation" lead="Underlined tabs for the main sections (they glide between items). The pill style is for small in-page switches.">
      <Demo name="Tabs · underline (main navigation)" source="arc+" importName="Tabs, TabsList, TabsTrigger" wide notes={{ do: ["The app's main tabs, under the banner"], dont: ["More than 5 tabs: rethink the structure"] }}>
        <Tabs variant="underline" value={tabA} onValueChange={setTabA}>
          <TabsList aria-label="Main"><TabsTrigger value="home">Home</TabsTrigger><TabsTrigger value="facilities">Facilities</TabsTrigger><TabsTrigger value="emissions">Emissions</TabsTrigger><TabsTrigger value="reports">Reports</TabsTrigger></TabsList>
        </Tabs>
      </Demo>
      <Demo name="Tabs · pill" source="arc" importName="Tabs">
        <Tabs value={tabB} onValueChange={setTabB}>
          <TabsList aria-label="Facility"><TabsTrigger value="collect">Data</TabsTrigger><TabsTrigger value="sources">Sources</TabsTrigger><TabsTrigger value="people">People</TabsTrigger></TabsList>
          <TabsContent value="collect">This month&rsquo;s sources.</TabsContent>
          <TabsContent value="sources">What this facility measures.</TabsContent>
          <TabsContent value="people">Who is assigned here.</TabsContent>
        </Tabs>
      </Demo>
      <Demo name="Breadcrumb" source="arc" importName="Breadcrumb">
        <Breadcrumb items={[{ label: "Facilities", href: "#" }, { label: "Doha Hotel", href: "#" }, { label: "Data collection" }]} />
      </Demo>
      <Demo name="Pagination" source="arc" importName="Pagination">
        <Pagination page={page} pageCount={8} onPageChange={setPage} label="Records pages" />
      </Demo>
    </DocSection>

    <DocSection id="data" title="Data display" lead="Every number shows its value, unit, period and how complete it is.">
      <Demo name="KpiCard" source="arc+" importName="KpiCard" wide notes={{ do: ["goodWhen=\"down\" for emissions: a rise reads amber, a fall green", "Say what the number is based on"], dont: ["A total without its coverage"] }}>
        <div className={styles.kpiRow}>
          <KpiCard label="November emissions" value={1286.4} decimals={1} suffix=" tCO₂e" context="Based on 24 of 31 sources" />
          <KpiCard label="Year to date" value={13902} suffix=" tCO₂e" change="+4.1%" goodWhen="down" context="vs same months of 2025" />
          <KpiCard label="Data coverage" value={77} suffix="%" change="On track" context="7 sources still missing"><CompletenessMeter submitted={24} total={31} label="Coverage" showCount={false} /></KpiCard>
        </div>
      </Demo>
      <Demo name="EmissionValue" source="sa-nest" importName="EmissionValue" notes={{ do: ["The only way to print an amount with a unit", "null renders Missing, never 0"] }}>
        <div className={styles.stack}><EmissionValue value={1286.4} size="lg" basis="Based on 24 of 31 sources" /><EmissionValue value={412.6} /><EmissionValue value={50000} unit="kWh" decimals={0} size="sm" /><EmissionValue value={null} /></div>
      </Demo>
      <Demo name="CompletenessMeter" source="sa-nest" importName="CompletenessMeter" notes={{ do: ["Green is submitted; hatching is what's missing"] }}>
        <div className={styles.stack}><CompletenessMeter submitted={8} total={10} label="Doha Hotel" /><CompletenessMeter submitted={6} total={6} label="Lusail Hotel" /><CompletenessMeter submitted={1} total={6} label="Al Wakrah Hotel" /></div>
      </Demo>
      <Demo name="ScopeSplit" source="sa-nest" importName="ScopeSplit">
        <div className={styles.stack}><ScopeSplit scope1={14} scope2={56} scope3={30} /><Caption>Scope 1 14% · Scope 2 56% · Scope 3 30%</Caption></div>
      </Demo>
      <Demo name="DataTable" source="arc" importName="DataTable, FilterToolbar" wide notes={{ do: ["Sortable columns for what people compare", "Filter toolbar above long tables"] }}>
        <FilterToolbar filters={filters} onRemove={id => setFilters(f => f.filter(x => x.id !== id))} onClearAll={() => setFilters([])} addFilter={{ fields: [{ id: "status", label: "Status", options: ["Submitted", "Missing", "Not applicable"] }, { id: "facility", label: "Facility", options: facilities.map(f => f.name) }], onAdd: chip => setFilters(f => [...f.filter(x => x.id !== chip.id), chip]) }} />
        <div className={styles.gapTop}><DataTable<TeamRow> rows={myTeam as TeamRow[]} columns={teamColumns} rowKey="name" caption="Team" itemName={{ one: "person", other: "people" }} /></div>
      </Demo>
      <Demo name="Avatar and AvatarGroup" source="arc" importName="Avatar, AvatarGroup">
        <Row><Avatar name="Yusuf Ali" /><Avatar name="Priya Menon" size="lg" /><AvatarGroup members={[{ name: "Ahmed Karim" }, { name: "Fatima Rahman" }, { name: "Yusuf Ali" }, { name: "Priya Menon" }, { name: "Daniel Costa" }]} max={3} /></Row>
      </Demo>
      <Demo name="Timeline" source="arc" importName="Timeline" notes={{ do: ["Record versions and the activity log: who, what, when, why"] }}>
        <Timeline label="Generator diesel, versions" now={NOW} events={[
          { id: "v2", at: Date.UTC(2026, 10, 27, 14, 5), actor: "Priya Menon", title: "Revised to 420 L", meta: "Corrected after the invoice arrived", tone: "neutral" },
          { id: "v1", at: Date.UTC(2026, 10, 26, 9, 30), actor: "Priya Menon", title: "Submitted 400 L", meta: "Evidence: fuel-log-nov.pdf", tone: "success" },
        ]} />
      </Demo>
    </DocSection>

    <DocSection id="charts" title="Charts" lead="Scope 1 purple, Scope 2 green, Scope 3 cyan. An incomplete month is outlined and faded, never drawn as a drop. Every chart has a text alternative.">
      <Demo name="StackedBarChart" source="sa-nest" importName="StackedBarChart" wide notes={{ do: ["Monthly emissions by scope"], dont: ["Showing a partial month as if it were complete"] }}>
        <StackedBarChart data={orgMonthly} />
      </Demo>
    </DocSection>

    <DocSection id="progress" title="Progress and limits" lead="Show how far along something is, and plan limits exactly where people add things.">
      <Demo name="LimitMeter" source="sa-nest" importName="LimitMeter" notes={{ do: ["Show it in the Add dialog, not after the click", "At the limit, offer Request more"] }}>
        <div className={styles.stack}><LimitMeter label="Facilities" used={3} limit={5} /><LimitMeter label="Managers" used={2} limit={2} /></div>
      </Demo>
      <Demo name="Progress" source="arc+" importName="Progress">
        <div className={styles.stack}><Progress value={64} label="Import" showValue /><Progress value={100} label="Upload complete" showValue /></div>
      </Demo>
      <Demo name="Stepper" source="arc" importName="Stepper" wide notes={{ do: ["Multi-step flows: spreadsheet import, onboarding a customer"] }}>
        <Stepper current={1} steps={[{ id: "template", label: "Download template" }, { id: "upload", label: "Upload file" }, { id: "review", label: "Review rows" }, { id: "import", label: "Import" }]} />
      </Demo>
      <Demo name="OnboardingChecklist" source="arc" importName="OnboardingChecklist" wide notes={{ do: ["The Org Admin's setup checklist on Home"] }}>
        <OnboardingChecklist title="Set up Qatar Hotel Group" defaultCompleted={["profile", "facilities"]} steps={[
          { id: "profile", title: "Complete the organisation profile" },
          { id: "facilities", title: "Add your facilities" },
          { id: "people", title: "Invite your CXO and Managers", actionLabel: "Invite" },
          { id: "sources", title: "Set up what each facility measures", actionLabel: "Set up" },
        ]} />
      </Demo>
    </DocSection>

    <DocSection id="feedback" title="Feedback" lead="Say what happened and what to do next. No apologies, no &quot;successfully&quot;.">
      <Demo name="Alert" source="arc" importName="Alert" wide>
        <div className={styles.stack}>
          <Alert tone="info" title="SA-NEST sees plans, usage and status only">Organisations&rsquo; emissions, sources and people are never visible here.</Alert>
          <Alert tone="success" title="November data submitted">All sources for Doha Hotel are in.</Alert>
          <Alert tone="warning" title="2 sources missing">District cooling and chiller refrigerant are due 10 Dec.</Alert>
          <Alert tone="danger" title="Import stopped">Row 4: the unit should be kWh. Fix the file and upload it again.</Alert>
        </div>
      </Demo>
      <Demo name="ReadOnlyNotice" source="sa-nest" importName="ReadOnlyNotice" wide notes={{ do: ["One per page, at the top, saying why and who can change it"] }}>
        <div className={styles.stack}><ReadOnlyNotice reason="period-closed" /><ReadOnlyNotice reason="plan-expired" /></div>
      </Demo>
      <Demo name="Toast" source="arc" importName="Toast" notes={{ do: ["Confirm a finished action in a few words: \"Saved\", \"Invitation sent\""] }}>
        <Row><Button variant="secondary" onClick={() => setToast(true)}>Save a value</Button></Row>
        <Toast title="Saved" description="District cooling · 11,200 TRh" open={toast} onOpenChange={setToast} />
      </Demo>
      <Demo name="EmptyState" source="arc" importName="EmptyState" notes={{ do: ["Explain what goes here and offer the first action"] }}>
        <EmptyState title="No sources yet" description="Add what this facility uses, such as grid electricity or generator diesel." action={<Button variant="primary" size="sm">Add source</Button>} />
      </Demo>
      <Demo name="Skeleton" source="arc" importName="Skeleton">
        <Skeleton lines={3} avatar />
      </Demo>
    </DocSection>

    <DocSection id="overlays" title="Overlays" lead="Dialogs for decisions with consequences, drawers for entering data beside the page, popovers for small extras.">
      <Demo name="Dialog" source="arc" importName="Dialog, DialogTrigger, DialogContent" notes={{ do: ["Destructive or consequential actions: state the consequence"] }}>
        <Dialog>
          <DialogTrigger asChild><Button variant="danger">Deactivate Yusuf Ali</Button></DialogTrigger>
          <DialogContent title="Deactivate Yusuf Ali?" description="He is signed out at once and his seat is freed. His uploads and history stay under his name.">
            <div className={styles.dialogActions}><Button variant="secondary">Cancel</Button><Button variant="danger">Deactivate</Button></div>
          </DialogContent>
        </Dialog>
      </Demo>
      <Demo name="Drawer" source="arc" importName="Drawer, DrawerTrigger, DrawerContent" notes={{ do: ["Add data: the facility stays visible behind it"] }}>
        <Drawer>
          <DrawerTrigger asChild><Button variant="primary">Add data</Button></DrawerTrigger>
          <DrawerContent title="Add data" description="Doha Hotel · Scope 2 · District cooling" side="right">
            <div className={styles.stack}><EmissionValue value={7.28} basis="11,200 TRh × 0.65 kgCO₂e (demo factor)" /><Button variant="primary">Save</Button></div>
          </DrawerContent>
        </Drawer>
      </Demo>
      <Demo name="FullViewModal" source="sa-nest" importName="FullViewModal" notes={{ do: ["Focused multi-step tasks: adding or importing Scope 1, 2 and 3 data", "Put the context (facility, steps) in the aside"], dont: ["Short confirmations: use Dialog"] }}>
        <Row><Button variant="primary" onClick={() => setFullView(true)}>Open full view</Button></Row>
        <FullViewModal open={fullView} onOpenChange={setFullView} title="Add Scope 1 data" description="Doha Hotel · Diplomatic Area, West Bay, Doha, Qatar · November 2026" aside={<p className={styles.popoverText}>Facility and steps go here.</p>}>
          <p className={styles.popoverText}>The current step goes here.</p>
        </FullViewModal>
      </Demo>
      <Demo name="Popover and Tooltip" source="arc" importName="Popover, Tooltip">
        <Row>
          <Popover>
            <PopoverTrigger asChild><Button variant="secondary">How is this calculated?</Button></PopoverTrigger>
            <PopoverContent><p className={styles.popoverText}>Quantity × emission factor ÷ 1,000 = tCO₂e. Factor set: demo v1.</p></PopoverContent>
          </Popover>
          <Tooltip content="Facilities 5 of 5. Request more to add another."><Button variant="secondary">Add facility</Button></Tooltip>
        </Row>
      </Demo>
    </DocSection>

    <DocSection id="layout" title="Layout" lead="Panels hold the content of a page. Flat, 12px corners, a header with a title and up to two controls.">
      <Demo name="Panel" source="sa-nest" importName="Panel" wide>
        <Panel title="Facilities this month" actions={<Button variant="secondary" size="sm">Open</Button>}>
          <div className={styles.stack}>{facilities.slice(0, 3).map(f => <div key={f.id} className={styles.panelRow}><span>{f.name}</span><CompletenessMeter submitted={f.submitted} total={f.total} label={f.name} /></div>)}</div>
        </Panel>
      </Demo>
    </DocSection>
  </>;
}
