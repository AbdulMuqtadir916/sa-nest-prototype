/*
 * A generated report: a standard's structure (mock/frameworks.ts) filled from an inventory (lib/inventory.ts).
 * The same document is shown as the preview, downloaded as a printable HTML file (save as PDF from the browser) and
 * as CSV. Every item says whether SA Nest filled it ("data"), the organisation must ("input"), or it isn't tracked ("na").
 * Wording never claims certification, assurance or endorsement.
 */
import type { Framework, InventoryKey } from "@/mock";
import type { Inventory } from "./inventory";

export type ItemStatus = "data" | "input" | "na";
export interface ReportItem { ref?: string; title: string; status: ItemStatus; value?: string; detail?: string }
export interface ReportSection { title: string; intro?: string; items: ReportItem[] }
export interface ReportDoc {
  title: string;
  framework: Framework;
  boundaryLabel: string;
  periodLabel: string;
  generated: string;
  generatedBy: string;
  draft: boolean;
  headline: { label: string; value: string }[];
  sections: ReportSection[];
  counts: Record<ItemStatus, number>;
  disclaimer: string;
}

const t = (n: number) => `${n.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} tCO₂e`;
const num = (n: number, d = 0) => n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "—");

export interface ReportContext { boundaryLabel: string; boundaryDetail: string; periodLabel: string; baseYearLabel: string; generatedBy: string; draft: boolean; sector?: string }

function resolve(key: InventoryKey, inv: Inventory, ctx: ReportContext): { value: string; detail?: string } {
  const s12 = inv.scope1 + inv.scope2;
  switch (key) {
    case "boundary": return { value: ctx.boundaryLabel, detail: ctx.boundaryDetail };
    case "period": return { value: ctx.periodLabel, detail: `${inv.months.length} ${inv.months.length === 1 ? "month" : "months"}${ctx.draft ? " · includes a month still open" : " · all months closed"}` };
    case "scope1": return { value: t(inv.scope1), detail: "Fuel in equipment and vehicles, gas, refrigerant top-ups" };
    case "scope2": return { value: t(inv.scope2), detail: "Grid electricity, district cooling, heat · location-based factors" };
    case "scope3": return { value: t(inv.scope3), detail: "Categories 1, 5 and 6 only (the ones SA Nest tracks)" };
    case "scope12": return { value: t(s12), detail: `Scope 1 ${t(inv.scope1)} · Scope 2 ${t(inv.scope2)}` };
    case "total": return { value: t(inv.total) };
    case "s3cat1": return { value: t(inv.s3[1] ?? 0), detail: "Spend-based purchases and mains water" };
    case "s3cat5": return { value: t(inv.s3[5] ?? 0), detail: `${num(inv.wasteT, 1)} t collected, by treatment` };
    case "s3cat6": return { value: t(inv.s3[6] ?? 0), detail: "Flights, passenger-km from the travel agency" };
    case "s3categories": return { value: t(inv.scope3), detail: `Cat 1 ${t(inv.s3[1] ?? 0)} · Cat 5 ${t(inv.s3[5] ?? 0)} · Cat 6 ${t(inv.s3[6] ?? 0)}` };
    case "s3share": return { value: pct(inv.scope3, inv.total), detail: `${t(inv.scope3)} of ${t(inv.total)}` };
    case "s3targetNeeded": {
      const share = inv.total ? inv.scope3 / inv.total : 0;
      return share >= 0.4
        ? { value: "Yes", detail: `Scope 3 is ${pct(inv.scope3, inv.total)} of the total; the SBTi asks for a Scope 3 target at 40% or more` }
        : { value: "Not on this inventory", detail: `Scope 3 is ${pct(inv.scope3, inv.total)}, under the SBTi's 40% threshold (only three categories are tracked)` };
    }
    case "intensity": return inv.areaM2
      ? { value: `${num((inv.total * 1000) / inv.areaM2, 2)} kgCO₂e per m²`, detail: `All scopes over ${num(inv.areaM2)} m² of floor area · Scope 1+2: ${num((s12 * 1000) / inv.areaM2, 2)} kg per m²` }
      : { value: "—", detail: "No floor area recorded for these facilities" };
    case "change": return inv.previous.hasData
      ? { value: `${inv.total <= inv.previous.total ? "−" : "+"}${Math.abs(((inv.total - inv.previous.total) / (inv.previous.total || 1)) * 100).toFixed(1)}% on the same months last year`, detail: `${t(inv.previous.total)} a year earlier; not adjusted for facilities or sources added since` }
      : { value: "No earlier data", detail: "Needs the same months of the previous year" };
    case "energy": return { value: `${num(inv.energyGJ)} GJ`, detail: "Fuel, gas, electricity, cooling and heat, converted with demo factors" };
    case "gridShare": return { value: pct(inv.gridGJ, inv.energyGJ), detail: `${num(inv.gridGJ)} GJ of grid electricity` };
    case "water": return { value: `${num(inv.waterM3)} m³`, detail: "Mains water from the water meters" };
    case "waste": return { value: `${num(inv.wasteT, 1)} t`, detail: "All waste contracts" };
    case "clinicalWaste": return { value: `${num(inv.clinicalWasteT, 1)} t`, detail: "Waste sent for incineration" };
    case "factors": return { value: inv.factorSet, detail: "Matched per source on activity, unit, fuel, refrigerant, vehicle or supplier kind" };
    case "quality": return { value: `${pct(inv.received, inv.expected)} of monthly values in`, detail: `${inv.received} of ${inv.expected} received · ${inv.estimated} estimated · missing values are left out, never counted as 0` };
    case "approach": return { value: "GHG Protocol Corporate Standard", detail: `Activity data × emission factors · ${inv.factorSet}` };
    case "baseYear": return { value: ctx.baseYearLabel, detail: "The period this report covers" };
    case "sbtiPathway": {
      const target = s12 * (1 - 0.042 * 5);
      return { value: `${t(target)} by five years on`, detail: `From ${t(s12)}: 4.2% of the base year each year (the SBTi's 1.5°C rate for absolute targets). Illustrative only` };
    }
  }
}

export function buildReport(framework: Framework, inv: Inventory, ctx: ReportContext): ReportDoc {
  // SASB: the industry follows the organisation's sector.
  const INDUSTRY: Record<string, string> = { Hospitality: "Hotels & Lodging", Healthcare: "Health Care Delivery" };
  const industry = ctx.sector ? INDUSTRY[ctx.sector] : undefined;
  const sections = framework.sections.map(sec => ({
    title: sec.title,
    intro: sec.intro ?? (framework.id === "sasb" && sec.title === "Industry metrics" ? (industry ? `SASB industry: ${industry}.` : "Choose the SASB industry standard for this organisation; general metrics shown.") : undefined),
    items: sec.items.filter(it => !it.sector || it.sector === ctx.sector).map((it): ReportItem => it.key
      ? { ref: it.ref, title: it.title, status: "data", ...resolve(it.key, inv, ctx) }
      : it.input ? { ref: it.ref, title: it.title, status: "input", detail: it.input }
      : { ref: it.ref, title: it.title, status: "na", detail: it.na }),
  }));
  const all = sections.flatMap(s => s.items);
  return {
    title: `${framework.name} report · ${ctx.boundaryLabel} · ${ctx.periodLabel}`,
    framework, boundaryLabel: ctx.boundaryLabel, periodLabel: ctx.periodLabel,
    generated: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }),
    generatedBy: ctx.generatedBy, draft: ctx.draft,
    headline: [
      { label: "Total", value: t(inv.total) },
      { label: "Scope 1", value: t(inv.scope1) },
      { label: "Scope 2 (location-based)", value: t(inv.scope2) },
      { label: "Scope 3 (categories 1, 5, 6)", value: t(inv.scope3) },
    ],
    sections,
    counts: { data: all.filter(i => i.status === "data").length, input: all.filter(i => i.status === "input").length, na: all.filter(i => i.status === "na").length },
    disclaimer: `Prepared by SA Nest following the structure of ${framework.name}. It is not assured, verified, certified or endorsed by ${framework.body}. Figures use demo emission factors; check them before publishing.`,
  };
}

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] as string));
const STATUS_WORD: Record<ItemStatus, string> = { data: "From SA Nest data", input: "Add before publishing", na: "Not tracked" };

/** A self-contained, printable HTML file of the report (open it and save as PDF). */
export function reportHtml(doc: ReportDoc): string {
  const rows = doc.sections.map(s => `<h2>${esc(s.title)}</h2>${s.intro ? `<p class="intro">${esc(s.intro)}</p>` : ""}<table>${s.items.map(i =>
    `<tr class="${i.status}"><td class="ref">${esc(i.ref ?? "")}</td><td><b>${esc(i.title)}</b>${i.detail ? `<small>${esc(i.detail)}</small>` : ""}</td><td class="val">${i.value ? esc(i.value) : ""}<span class="tag">${STATUS_WORD[i.status]}</span></td></tr>`).join("")}</table>`).join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(doc.title)}</title><style>
body{font:14px/1.5 -apple-system,"IBM Plex Sans",Segoe UI,sans-serif;color:#0c1220;max-width:860px;margin:40px auto;padding:0 24px}
h1{font-size:24px;font-weight:600;margin:0 0 4px}h2{font-size:16px;margin:28px 0 8px;padding-bottom:6px;border-bottom:1px solid #e4e7ec}
.meta{color:#475467;margin:0 0 20px}.draft{display:inline-block;padding:2px 8px;border-radius:4px;background:#fef0c7;color:#93370d;font-size:12px}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:16px 0}.kpis div{border:1px solid #e4e7ec;border-radius:8px;padding:10px}.kpis span{display:block;color:#667085;font-size:12px}.kpis b{font-size:16px}
table{width:100%;border-collapse:collapse}td{padding:8px 6px;border-bottom:1px solid #f2f4f7;vertical-align:top}td small{display:block;color:#667085;font-size:12px}
.ref{width:90px;color:#667085;font-size:12px}.val{width:240px;text-align:right}.tag{display:block;font-size:11px;color:#667085}
tr.input .tag{color:#b54708}tr.na .tag{color:#667085}tr.data .tag{color:#067647}.intro{color:#475467}
footer{margin-top:32px;padding-top:12px;border-top:1px solid #e4e7ec;color:#667085;font-size:12px}@media print{body{margin:0}}
</style></head><body><h1>${esc(doc.framework.name)} report</h1>
<p class="meta">${esc(doc.boundaryLabel)} · ${esc(doc.periodLabel)} · generated ${esc(doc.generated)} by ${esc(doc.generatedBy)} ${doc.draft ? '<span class="draft">Draft: includes a month still open</span>' : ""}</p>
<div class="kpis">${doc.headline.map(h => `<div><span>${esc(h.label)}</span><b>${esc(h.value)}</b></div>`).join("")}</div>
<p class="meta">${doc.counts.data} items from SA Nest data · ${doc.counts.input} to add before publishing · ${doc.counts.na} not tracked</p>
${rows}<footer>${esc(doc.disclaimer)}</footer></body></html>`;
}

export function reportCsv(doc: ReportDoc): string {
  const lines = [["section", "reference", "item", "value", "detail", "status"], ...doc.sections.flatMap(s => s.items.map(i => [s.title, i.ref ?? "", i.title, i.value ?? "", i.detail ?? "", STATUS_WORD[i.status]]))];
  return lines.map(l => l.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
}
