"use client";

/* Components, part 1: actions, status and form controls. */
import { useState } from "react";
import { Download, Pencil, Plus, Trash2, Upload } from "lucide-react";
import {
  Badge, Button, Checkbox, Combobox, DatePicker, DropdownMenu, FileDropzone, IconButton, Input, NumberField, PasswordField,
  RadioCards, RadioGroup, ScopeTag, SearchField, SegmentedControl, Select, StatusBadge, STATUSES, Switch, Textarea,
} from "@/components/ui";
import { Caption, Demo, DocSection, Row } from "./doc-ui";
import styles from "./ds.module.css";

export function ComponentsInputs() {
  const [saving, setSaving] = useState(false);
  const [range, setRange] = useState("month");
  const [scope2, setScope2] = useState("location");
  const [fuel, setFuel] = useState("diesel");
  const [search, setSearch] = useState("");
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 10, 30));
  const [qty, setQty] = useState(11200);
  const [notify, setNotify] = useState(true);
  const [method, setMethod] = useState("manual");

  return <>
    <DocSection id="buttons" title="Buttons" lead="One primary action per area. Verb first, sentence case, 1 to 3 words.">
      <Demo name="Button · variants" source="arc" importName="Button" notes={{ do: ["Primary for the main action (Save, Assign, Submit)", "Secondary for everything else"], dont: ["Two primary buttons side by side", "Disabled buttons without a reason nearby"] }}>
        <Row><Button variant="primary">Save</Button><Button variant="secondary">Cancel</Button><Button variant="ghost">Edit</Button><Button variant="danger">Deactivate</Button></Row>
      </Demo>
      <Demo name="Button · sizes and states" source="arc" importName="Button">
        <Row><Button size="sm">Small</Button><Button size="md">Medium</Button><Button size="lg">Large</Button></Row>
        <Row>
          <Button variant="primary" loading={saving} onClick={() => { setSaving(true); setTimeout(() => setSaving(false), 1400); }}>{saving ? "Saving" : "Save (try me)"}</Button>
          <Button variant="secondary"><Upload size={15} />Import spreadsheet</Button>
          <Button variant="secondary" disabled>Disabled</Button>
        </Row>
      </Demo>
      <Demo name="IconButton" source="sa-nest" importName="IconButton" notes={{ do: ["Always give it a label: it becomes the tooltip and the screen-reader name"] }}>
        <Row><IconButton label="Edit" icon={<Pencil size={16} />} /><IconButton label="Download" icon={<Download size={16} />} variant="secondary" /><IconButton label="Add facility" icon={<Plus size={16} />} variant="primary" /><IconButton label="Remove" icon={<Trash2 size={16} />} variant="danger" /></Row>
      </Demo>
      <Demo name="DropdownMenu" source="arc" importName="DropdownMenu" notes={{ do: ["Organisation switcher, period selector, row actions"] }}>
        <Row><DropdownMenu label="November 2026" items={[{ label: "November 2026" }, { label: "October 2026" }, { label: "FY 2026 (year to date)", separatorBefore: true }]} /></Row>
      </Demo>
    </DocSection>

    <DocSection id="status" title="Status and scope" lead="Every status has one fixed wording, colour and icon, so it reads the same on every screen.">
      <Demo name="StatusBadge" source="sa-nest" importName="StatusBadge" wide notes={{ do: ["Use the status names, not your own wording", "Data: submitted, missing, not applicable, revised"], dont: ["Colour without a label"] }}>
        <div className={styles.statusGrid}>{STATUSES.map(s => <div key={s} className={styles.statusItem}><StatusBadge status={s} /><code>{s}</code></div>)}</div>
      </Demo>
      <Demo name="ScopeTag" source="sa-nest" importName="ScopeTag" notes={{ do: ["Add plain language on first mention: people think in sources, not scopes"] }}>
        <div className={styles.stack}><ScopeTag scope={1} plain /><ScopeTag scope={2} plain /><ScopeTag scope={2} market /><ScopeTag scope={3} /></div>
      </Demo>
      <Demo name="Badge" source="arc" importName="Badge">
        <Row><Badge>Neutral</Badge><Badge tone="success">Success</Badge><Badge tone="info">Info</Badge><Badge tone="warning">Warning</Badge><Badge tone="danger">Danger</Badge><Badge tone="warning" size="sm">4</Badge></Row>
        <Caption>Prefer StatusBadge for states. Plain Badge is for counts and neutral labels.</Caption>
      </Demo>
    </DocSection>

    <DocSection id="forms" title="Form fields" lead="Labels above fields, units inside or beside number fields, errors in plain language saying what to do.">
      <Demo name="Input" source="arc" importName="Input">
        <div className={styles.formCol}>
          <Input label="Facility name" placeholder="Doha Hotel" defaultValue="Doha Hotel" />
          <Input label="Email" type="email" placeholder="name@company.com" description="We send the invitation here." />
          <Input label="Floor area (m²)" defaultValue="-25" error="Enter an area of 0 or more." />
        </div>
      </Demo>
      <Demo name="NumberField" source="arc" importName="NumberField" notes={{ do: ["The unit is fixed by the source and shown, never typed"] }}>
        <div className={styles.formCol}><NumberField label="District cooling" value={qty} onValueChange={setQty} step={100} suffix=" TRh" /></div>
      </Demo>
      <Demo name="Select" source="arc" importName="Select">
        <div className={styles.formCol}><Select label="Fuel" value={fuel} onValueChange={setFuel} options={[{ value: "diesel", label: "Diesel" }, { value: "lpg", label: "LPG" }, { value: "gas", label: "Natural gas" }]} /></div>
      </Demo>
      <Demo name="Combobox" source="arc" importName="Combobox" notes={{ do: ["When the list is long enough to need typing (facilities, people)"] }}>
        <div className={styles.formCol}><Combobox label="Reporting Manager" placeholder="Search people" options={[{ value: "ahmed", label: "Ahmed Karim" }, { value: "fatima", label: "Fatima Rahman" }, { value: "hana", label: "Hana Saleh" }]} /></div>
      </Demo>
      <Demo name="SearchField" source="arc" importName="SearchField">
        <div className={styles.formCol}><SearchField label="Search facilities" placeholder="Search facilities" value={search} onValueChange={setSearch} /></div>
      </Demo>
      <Demo name="DatePicker" source="arc" importName="DatePicker">
        <div className={styles.formCol}><DatePicker label="Plan end date" value={date} onChange={setDate} /></div>
      </Demo>
      <Demo name="Textarea" source="arc" importName="Textarea">
        <div className={styles.formCol}><Textarea label="Reason for change" placeholder="Corrected after the invoice arrived" description="Required when you edit a submitted value." /></div>
      </Demo>
      <Demo name="PasswordField" source="arc" importName="PasswordField">
        <div className={styles.formCol}><PasswordField label="Password" defaultValue="demo1234" /></div>
      </Demo>
      <Demo name="FileDropzone" source="arc" importName="FileDropzone" wide notes={{ do: ["Evidence (invoices, meter photos) and spreadsheet imports"] }}>
        <FileDropzone label="Evidence" description="Drop an invoice or a meter photo, or choose a file" accept=".pdf,.png,.jpg,.xlsx,.csv" maxFiles={3} />
      </Demo>
    </DocSection>

    <DocSection id="selection" title="Selection controls" lead="Segmented control for 2 to 5 views of the same thing; radio cards for a choice that needs a description; switches for settings that apply at once.">
      <Demo name="SegmentedControl" source="arc" importName="SegmentedControl">
        <Row><SegmentedControl label="Range" value={range} onValueChange={setRange} options={[{ value: "month", label: "Month" }, { value: "year", label: "Year" }]} /></Row>
      </Demo>
      <Demo name="RadioGroup" source="arc" importName="RadioGroup">
        <RadioGroup label="Scope 2 reporting" value={scope2} onValueChange={setScope2} options={[{ value: "location", label: "Location-based", description: "Grid average factors" }, { value: "dual", label: "Location- and market-based", description: "Adds supplier-specific factors" }]} />
      </Demo>
      <Demo name="RadioCards" source="arc" importName="RadioCards" wide>
        <RadioCards value={method} onValueChange={setMethod} minColumnWidth={200} options={[{ value: "manual", label: "Enter by hand", description: "Type this month's value for each source" }, { value: "import", label: "Import a spreadsheet", description: "Use the pre-filled template for your sources" }]} />
      </Demo>
      <Demo name="Checkbox and Switch" source="arc" importName="Checkbox, Switch">
        <div className={styles.stack}>
          <Checkbox label="Nothing used this month" description="Records 0, so it isn't counted as missing" />
          <Switch label="Email me when data is missing" checked={notify} onCheckedChange={setNotify} />
        </div>
      </Demo>
    </DocSection>
  </>;
}
