"use client";

/*
 * Generate a report in a standard's structure (Reports tab). Org Admin and CXO; Engineers for their own facilities
 * (preview and download, no saving). **Needs PO**
 *   1 Standard   GHG Protocol, ISO 14064-1, GRI 305, IFRS S1/S2, SASB, TCFD, Science Based Targets (mock/frameworks.ts)
 *   2 Covers     which organisation(s) or facility, and which period (a month, the year so far, a full year)
 *   3 Preview    the report; each item marked From SA Nest data / Add before publishing / Not tracked
 *   Then         download (printable HTML → save as PDF), CSV, or save to Reports (Org Admin)
 * Figures come from lib/inventory.ts (the same records as every other screen). Never claims certification.
 */
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, CircleAlert, CircleDashed, Download, FilePlus2, Printer } from "lucide-react";
import { Button, FullViewModal, Select, Stepper } from "@/components/ui";
import { frameworks, findFramework } from "@/mock";
import { useInventory, type ReportPeriod } from "@/lib/inventory";
import { ALL_ORGS, useOrgScope, useOrganisations } from "@/lib/organisations";
import { activeFacilities, useFacilities } from "@/lib/people";
import { usePeriods } from "@/lib/periods";
import { saveGeneratedReport } from "@/lib/reports";
import { ORG_WIDE, can } from "@/lib/roles";
import { buildReport, reportCsv, reportHtml, type ItemStatus, type ReportDoc } from "@/lib/report-doc";
import type { Facility, User } from "@/types/domain";
import styles from "./report-builder.module.css";

type Step = "standard" | "covers" | "preview";
const STEPS: Step[] = ["standard", "covers", "preview"];
const STATUS: Record<ItemStatus, { label: string; icon: React.ReactNode }> = {
  data: { label: "From SA Nest data", icon: <Check size={12} /> },
  input: { label: "Add before publishing", icon: <CircleAlert size={12} /> },
  na: { label: "Not tracked", icon: <CircleDashed size={12} /> },
};

const COUNT_WORD: Record<ItemStatus, string> = { data: "filled from your data", input: "to add before publishing", na: "not tracked" };

export function ReportBuilder({ user, open, onOpenChange, start, facilityId, onDone }: {
  user: User; open: boolean; onOpenChange: (open: boolean) => void;
  /** Start on this facility (the Engineer's facility view). */
  facilityId?: string;
  /** Open on this standard (from a standard's card). */
  start?: string;
  onDone: (message: string) => void;
}) {
  const orgs = useOrganisations();
  const orgScope = useOrgScope();
  const all = activeFacilities(useFacilities());
  const periods = usePeriods();
  const myOrgs = user.role === "org-admin" ? orgs : orgs.filter(o => user.orgIds.includes(o.id));
  const [step, setStep] = useState<Step>(start ? "covers" : "standard");
  const [frameworkId, setFrameworkId] = useState(start ?? frameworks[0].id);
  const framework = findFramework(frameworkId) ?? frameworks[0];
  // Engineers report on their own facilities only.
  const facilityOnly = user.role === "engineer";
  const [boundary, setBoundary] = useState(facilityId ? `fac:${facilityId}` : facilityOnly ? `fac:${user.facilityIds[0]}`
    : orgScope === ALL_ORGS && user.role === "org-admin" ? "all" : `org:${myOrgs.find(o => o.id === orgScope)?.id ?? myOrgs[0]?.id}`);

  // Periods: the year so far, last full year, and each of the last 12 months.
  const year = periods[0].id.slice(0, 4);
  const lastYear = String(Number(year) - 1);
  const ofYear = (y: string) => periods.filter(p => p.id.startsWith(y));
  const options: ReportPeriod[] = [
    { id: `${lastYear}`, label: `${lastYear} (full year)`, months: ofYear(lastYear).map(p => p.id), closed: ofYear(lastYear).every(p => p.closed) },
    { id: `${year}-ytd`, label: `${year} so far (January to ${periods[0].label.split(" ")[0]})`, months: ofYear(year).map(p => p.id), closed: ofYear(year).every(p => p.closed) },
    ...periods.slice(0, 12).map(p => ({ id: p.id, label: p.label, months: [p.id], closed: p.closed })),
  ].filter(p => p.months.length);
  const [periodId, setPeriodId] = useState(options[0].id);
  const period = options.find(p => p.id === periodId) ?? options[0];

  // What the report covers.
  const forcedOrg = framework.oneOrganisation && boundary === "all";
  const effective = forcedOrg ? `org:${myOrgs[0]?.id}` : boundary;
  const [kind, id] = effective === "all" ? ["all", ""] : effective.split(":");
  const facilities: Facility[] = kind === "all" ? all.filter(f => myOrgs.some(o => o.id === f.orgId))
    : kind === "org" ? all.filter(f => f.orgId === id) : all.filter(f => f.id === id);
  const org = kind === "org" ? orgs.find(o => o.id === id) : kind === "fac" ? orgs.find(o => o.id === facilities[0]?.orgId) : undefined;
  const boundaryLabel = kind === "all" ? `All organisations (${myOrgs.length}, consolidated)` : kind === "org" ? org?.name ?? "" : `${facilities[0]?.name} · ${org?.name}`;
  const sites = facilities.filter(f => f.id !== ORG_WIDE);
  const boundaryDetail = `${sites.length} ${sites.length === 1 ? "facility" : "facilities"}${facilities.some(f => f.id === ORG_WIDE) ? " and Organisation-wide sources" : ""}: ${sites.map(f => f.name).join(", ") || "none"}`;

  const inv = useInventory(facilities, period.months);
  const doc: ReportDoc = buildReport(framework, inv, { boundaryLabel, boundaryDetail, periodLabel: period.label, baseYearLabel: period.label, generatedBy: user.name, draft: !period.closed, sector: org?.sector });
  const fileBase = `${framework.name}-${boundaryLabel}-${period.label}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  function download(content: string, type: string, ext: string) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = document.createElement("a"); a.href = url; a.download = `${fileBase}.${ext}`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function print() {
    const url = URL.createObjectURL(new Blob([reportHtml(doc)], { type: "text/html" }));
    const w = window.open(url, "_blank");
    if (w) w.addEventListener("load", () => w.print());
  }
  function save() {
    const r = saveGeneratedReport(user, { name: `${framework.name} report · ${boundaryLabel} · ${period.label}`, framework: framework.name, orgId: kind === "all" ? ALL_ORGS : org?.id,
      facilityId: kind === "fac" ? id : undefined, scopeLabel: boundaryLabel, periodId: period.id, periodLabel: period.label, closed: period.closed,
      tonnes: inv.total, scope1: inv.scope1, scope2: inv.scope2, scope3: inv.scope3, coverage: inv.expected ? Math.round((inv.received / inv.expected) * 100) : 0, estimated: inv.estimated });
    onDone(r.ok ? `"${r.report.name}" saved to Reports${period.closed ? "" : " as a draft: a month in it is still open"}.` : r.error);
  }

  const stepIndex = STEPS.indexOf(step);
  const aside = <>
    <Stepper orientation="vertical" label="Report steps" current={stepIndex} onStepSelect={i => { if (i < stepIndex) setStep(STEPS[i]); }}
      steps={[
        { id: "standard", label: "Standard", description: framework.name },
        { id: "covers", label: "What it covers", description: stepIndex > 0 ? `${boundaryLabel} · ${period.label}` : "Organisation, facility, period" },
        { id: "preview", label: "Preview and download", description: stepIndex > 1 ? `${doc.counts.input} to add before publishing` : undefined },
      ]} />
    <p className={styles.asideNote}>Reports follow a standard&rsquo;s structure. They aren&rsquo;t assured, certified or endorsed by the standard&rsquo;s body.</p>
  </>;

  return <FullViewModal open={open} onOpenChange={onOpenChange} title="Generate a report" description="Lay your inventory out in a reporting standard, then download or save it." aside={aside}>
    {step === "standard" ? <section className={styles.step} aria-label="Choose a standard">
      <h3 className={styles.stepTitle}>Which standard is this report for?</h3>
      <div className={styles.standards} role="radiogroup" aria-label="Standard">
        {frameworks.map(f => {
          const items = f.sections.flatMap(s => s.items);
          const filled = items.filter(i => i.key).length;
          return <button key={f.id} type="button" role="radio" aria-checked={f.id === frameworkId} className={styles.standard} data-selected={f.id === frameworkId || undefined}
            onClick={() => setFrameworkId(f.id)}>
            <span className={styles.standardHead}><b>{f.name}</b><small>{f.focus}</small></span>
            <span className={styles.standardPlain}>{f.plain}</span>
            <span className={styles.fill}><i style={{ width: `${(filled / items.length) * 100}%` }} /></span>
            <small className={styles.fillText}>{filled} of {items.length} items filled from your data{f.oneOrganisation ? " · one organisation at a time" : ""}</small>
          </button>;
        })}
      </div>
      <div className={styles.actions}><span /><Button variant="primary" onClick={() => setStep("covers")}>Continue<ArrowRight size={15} /></Button></div>
    </section> : null}

    {step === "covers" ? <section className={styles.step} aria-label="What the report covers">
      <h3 className={styles.stepTitle}>What does the {framework.name} report cover?</h3>
      <div className={styles.fields}>
        <Select label="Organisation or facility" value={effective} onValueChange={setBoundary}
          options={facilityOnly
            ? all.filter(f => user.facilityIds.includes(f.id)).map(f => ({ value: `fac:${f.id}`, label: f.name }))
            : [
              ...(user.role === "org-admin" && myOrgs.length > 1 && !framework.oneOrganisation ? [{ value: "all", label: "All organisations (consolidated)" }] : []),
              ...myOrgs.map(o => ({ value: `org:${o.id}`, label: `${o.name} (whole organisation)` })),
              ...all.filter(f => myOrgs.some(o => o.id === f.orgId) && f.id !== ORG_WIDE).map(f => ({ value: `fac:${f.id}`, label: `${f.name} · ${orgs.find(o => o.id === f.orgId)?.name}` })),
            ]} />
        <Select label="Period" value={period.id} onValueChange={setPeriodId} options={options.map(p => ({ value: p.id, label: `${p.label}${p.closed ? "" : " · still open"}` }))} />
      </div>
      {facilityOnly ? <p className={styles.note}>You can generate reports for the facilities you work at. Your Org Admin saves reports for the organisation.</p> : null}
      {forcedOrg ? <p className={styles.note}>SASB Standards are industry-specific, so this report covers one organisation.</p> : null}
      <ul className={styles.check}>
        <li>{boundaryDetail}</li>
        <li>{period.months.length} {period.months.length === 1 ? "month" : "months"}{period.closed ? ", all closed: the figures are final" : ", including a month still open: the report is a draft"}</li>
        <li data-warn={inv.received < inv.expected || undefined}>{inv.received} of {inv.expected} monthly values in{inv.estimated ? ` · ${inv.estimated} estimated` : ""}. Missing values are left out, never counted as 0.</li>
      </ul>
      <div className={styles.actions}>
        <Button variant="ghost" onClick={() => setStep("standard")}><ArrowLeft size={15} />Back</Button>
        <Button variant="primary" onClick={() => setStep("preview")}>Preview report<ArrowRight size={15} /></Button>
      </div>
    </section> : null}

    {step === "preview" ? <section className={styles.step} aria-label="Report preview">
      <div className={styles.previewBar}>
        <span className={styles.counts}>
          {(Object.keys(STATUS) as ItemStatus[]).map(s => <span key={s} className={styles.chip} data-status={s}>{STATUS[s].icon}{doc.counts[s]} {COUNT_WORD[s]}</span>)}
        </span>
        <span className={styles.previewActions}>
          <Button variant="ghost" size="sm" onClick={() => download(reportCsv(doc), "text/csv", "csv")}><Download size={14} />CSV</Button>
          <Button variant="secondary" size="sm" onClick={() => download(reportHtml(doc), "text/html", "html")}><Download size={14} />Download</Button>
          <Button variant="secondary" size="sm" onClick={print}><Printer size={14} />Print or save as PDF</Button>
          {can(user, "facility.manage") ? <Button variant="primary" size="sm" onClick={save}><FilePlus2 size={14} />Save to Reports</Button> : null}
        </span>
      </div>

      <article className={styles.doc} aria-label={doc.title}>
        <header className={styles.docHead}>
          <small>{framework.focus}</small>
          <h2>{framework.name} report</h2>
          <p>{doc.boundaryLabel} · {doc.periodLabel} · generated {doc.generated} by {doc.generatedBy}{doc.draft ? <span className={styles.draft}>Draft: a month is still open</span> : null}</p>
        </header>
        <div className={styles.kpis}>{doc.headline.map(h => <div key={h.label}><span>{h.label}</span><b className="num">{h.value}</b></div>)}</div>
        {doc.sections.map(s => <section key={s.title} className={styles.docSection}>
          <h3>{s.title}</h3>
          {s.intro ? <p className={styles.intro}>{s.intro}</p> : null}
          <ul>
            {s.items.map((i, n) => <li key={n} data-status={i.status}>
              <span className={styles.ref}>{i.ref}</span>
              <span className={styles.itemMain}><b>{i.title}</b>{i.detail ? <small>{i.detail}</small> : null}</span>
              <span className={styles.itemValue}>{i.value ? <b className="num">{i.value}</b> : null}<span className={styles.chip} data-status={i.status}>{STATUS[i.status].icon}{STATUS[i.status].label}</span></span>
            </li>)}
          </ul>
        </section>)}
        <footer className={styles.disclaimer}>{doc.disclaimer}</footer>
      </article>
      <div className={styles.actions}><Button variant="ghost" onClick={() => setStep("covers")}><ArrowLeft size={15} />Back</Button><span /></div>
    </section> : null}
  </FullViewModal>;
}
