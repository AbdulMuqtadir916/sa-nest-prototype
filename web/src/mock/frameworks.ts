/*
 * MOCK: the reporting standards SA Nest can lay a report out in, and what each one asks for.
 * Each item says where its value comes from:
 *   key     a figure SA Nest works out from the records (lib/inventory.ts resolves it)
 *   input   the organisation has to write or decide it before publishing (narrative, targets, assurance…)
 *   na      SA Nest doesn't track it yet; the report says so instead of leaving it blank or showing 0
 * Names only, no logos. Reports follow a standard's structure: SA Nest never claims certification, assurance or
 * endorsement by the standard's body (PRODUCT.md, "Rules to keep"). A backend would serve and version these.
 * Paragraph and metric references are a guide for the prototype: check them against the current standard. **Needs PO**
 */

export type InventoryKey =
  | "boundary" | "period" | "scope1" | "scope2" | "scope3" | "scope12" | "total"
  | "s3cat1" | "s3cat5" | "s3cat6" | "s3categories" | "s3share" | "s3targetNeeded"
  | "intensity" | "change" | "energy" | "gridShare" | "water" | "waste" | "clinicalWaste"
  | "factors" | "quality" | "approach" | "sbtiPathway" | "baseYear";

export interface FrameworkItem {
  /** Reference in the standard, e.g. "305-1". Optional. */
  ref?: string;
  title: string;
  /** Where the value comes from. */
  key?: InventoryKey;
  input?: string;
  na?: string;
  /** Industry-specific (SASB): shown only for organisations in this sector. */
  sector?: string;
}
export interface FrameworkSection { title: string; intro?: string; items: FrameworkItem[] }
export interface Framework {
  id: string;
  name: string;
  /** One line under the name, e.g. "Carbon accounting". */
  focus: string;
  /** What the report is, in plain words. */
  plain: string;
  /** The body that publishes the standard, for the "not endorsed by" line. */
  body: string;
  sections: FrameworkSection[];
  /** SASB is industry-specific: one organisation at a time. */
  oneOrganisation?: boolean;
}

const BOUNDARY: FrameworkSection = {
  title: "Organisation and period",
  items: [
    { title: "Organisations and facilities included", key: "boundary" },
    { title: "Reporting period", key: "period" },
  ],
};

export const frameworks: Framework[] = [
  {
    id: "ghg-protocol", name: "GHG Protocol", focus: "Carbon accounting", body: "the GHG Protocol (WRI and WBCSD)",
    plain: "A greenhouse gas inventory laid out like the GHG Protocol Corporate Standard: Scope 1, 2 and 3, with methodology.",
    sections: [
      { ...BOUNDARY, items: [...BOUNDARY.items, { title: "Consolidation approach", input: "State it: operational control, financial control or equity share." }] },
      { title: "Scope 1: direct emissions", items: [{ title: "Gross Scope 1", key: "scope1" }] },
      { title: "Scope 2: purchased energy", items: [
        { title: "Location-based Scope 2", key: "scope2" },
        { title: "Market-based Scope 2", input: "Needs supplier-specific factors or certificates; SA Nest collects location-based only." },
      ] },
      { title: "Scope 3: value chain", items: [
        { ref: "Cat 1", title: "Purchased goods and services (purchases, water)", key: "s3cat1" },
        { ref: "Cat 5", title: "Waste generated in operations", key: "s3cat5" },
        { ref: "Cat 6", title: "Business travel", key: "s3cat6" },
        { title: "Other categories (2–4, 7–15)", na: "Not tracked in SA Nest yet. List them as excluded and say why." },
      ] },
      { title: "Methodology", items: [
        { title: "Emission factors", key: "factors" },
        { title: "Data quality", key: "quality" },
        { title: "Base year and recalculation policy", input: "Choose a base year and when you'd recalculate it." },
      ] },
    ],
  },
  {
    id: "iso-14064", name: "ISO 14064-1", focus: "GHG quantification", body: "ISO",
    plain: "Emissions grouped into the ISO 14064-1:2018 categories, ready for an organisation's GHG report or a verifier.",
    sections: [
      BOUNDARY,
      { title: "Direct and energy emissions", items: [
        { ref: "Category 1", title: "Direct GHG emissions and removals", key: "scope1" },
        { ref: "Category 2", title: "Indirect emissions from imported energy", key: "scope2" },
      ] },
      { title: "Other indirect emissions", items: [
        { ref: "Category 3", title: "Transportation (business travel)", key: "s3cat6" },
        { ref: "Category 4", title: "Products used by the organisation (purchases, water, waste)", key: "s3categories" },
        { ref: "Categories 5–6", title: "Use of products sold; other sources", na: "Not tracked in SA Nest yet." },
      ] },
      { title: "Quality", items: [
        { title: "Quantification approach", key: "factors" },
        { title: "Uncertainty assessment", input: "Describe the main uncertainties (estimates, spend-based factors)." },
        { title: "Verification", input: "Not verified. Verification is done by an independent body, outside SA Nest." },
      ] },
    ],
  },
  {
    id: "gri", name: "GRI 305", focus: "Impact reporting", body: "the Global Reporting Initiative",
    plain: "The emissions disclosures of GRI 305: Emissions, for a sustainability report.",
    sections: [
      BOUNDARY,
      { title: "GRI 305: Emissions", items: [
        { ref: "305-1", title: "Direct (Scope 1) GHG emissions", key: "scope1" },
        { ref: "305-2", title: "Energy indirect (Scope 2) GHG emissions, location-based", key: "scope2" },
        { ref: "305-3", title: "Other indirect (Scope 3) GHG emissions", key: "scope3" },
        { ref: "305-4", title: "GHG emissions intensity", key: "intensity" },
        { ref: "305-5", title: "Reduction of GHG emissions", key: "change" },
        { ref: "305-6", title: "Emissions of ozone-depleting substances", input: "SA Nest records refrigerant top-ups in kg; convert ozone-depleting ones (e.g. R-22) to CFC-11 equivalent." },
        { ref: "305-7", title: "NOx, SOx and other air emissions", na: "Not tracked in SA Nest." },
      ] },
      { title: "Management approach", items: [{ ref: "3-3", title: "How emissions are managed", input: "Describe policies, responsibilities and actions." }] },
    ],
  },
  {
    id: "ifrs", name: "IFRS S1 / S2", focus: "Sustainability disclosures", body: "the IFRS Foundation (ISSB)",
    plain: "Climate-related disclosures in the IFRS S2 structure, with the GHG metrics filled from your data.",
    sections: [
      BOUNDARY,
      { title: "Governance, strategy and risk management", intro: "IFRS S1 and S2 ask for these in your own words.", items: [
        { title: "Governance of climate-related risks and opportunities", input: "Who oversees them, and how." },
        { title: "Strategy: risks, opportunities and resilience", input: "Describe them and their effect on the business." },
        { title: "Risk management", input: "How risks are identified, assessed and managed." },
      ] },
      { title: "Metrics: greenhouse gas emissions", items: [
        { ref: "S2 ¶29(a)", title: "Absolute gross Scope 1", key: "scope1" },
        { ref: "S2 ¶29(a)", title: "Absolute gross Scope 2 (location-based)", key: "scope2" },
        { ref: "S2 ¶29(a)", title: "Absolute gross Scope 3, and the categories included", key: "s3categories" },
        { ref: "S2 ¶29(a)", title: "Measurement approach", key: "approach" },
        { title: "Contractual instruments for Scope 2", input: "Say whether you hold any; SA Nest reports location-based." },
      ] },
      { title: "Targets", items: [{ title: "Climate-related targets and progress", input: "State any targets you have set." }] },
    ],
  },
  {
    id: "sasb", name: "SASB Standards", focus: "Industry standards", body: "the IFRS Foundation (SASB Standards)", oneOrganisation: true,
    plain: "The environmental metrics of your industry's SASB Standard (Hotels & Lodging or Health Care Delivery).",
    sections: [
      BOUNDARY,
      { title: "Energy", items: [
        { title: "Total energy consumed", key: "energy" },
        { title: "Percentage grid electricity", key: "gridShare" },
        { title: "Percentage renewable", input: "Needs renewable energy contracts or certificates." },
      ] },
      { title: "Industry metrics", items: [
        { title: "Total water withdrawn", key: "water", sector: "Hospitality" },
        { title: "Total amount of medical waste", key: "clinicalWaste", sector: "Healthcare" },
        { title: "Total waste collected", key: "waste" },
      ] },
      { title: "Greenhouse gas emissions", items: [{ title: "Scope 1 and 2", key: "scope12" }] },
    ],
  },
  {
    id: "tcfd", name: "TCFD", focus: "Climate disclosures", body: "the Task Force on Climate-related Financial Disclosures",
    plain: "The four TCFD pillars, with Metrics and Targets filled from your data.",
    sections: [
      BOUNDARY,
      { title: "Governance, Strategy, Risk Management", items: [
        { title: "Governance", input: "Board oversight and management's role." },
        { title: "Strategy", input: "Climate-related risks and opportunities, and scenario analysis." },
        { title: "Risk Management", input: "How climate-related risks are identified and managed." },
      ] },
      { title: "Metrics and Targets", items: [
        { ref: "(a)", title: "Metrics used: intensity and energy", key: "intensity" },
        { ref: "(a)", title: "Energy consumed", key: "energy" },
        { ref: "(b)", title: "Scope 1 and Scope 2", key: "scope12" },
        { ref: "(b)", title: "Scope 3", key: "scope3" },
        { ref: "(c)", title: "Targets and performance", input: "State targets; SA Nest shows the change against last year." },
      ] },
    ],
  },
  {
    id: "sbti", name: "Science Based Targets", focus: "Science-based targets", body: "the Science Based Targets initiative",
    plain: "A target-setting summary: base-year inventory, whether Scope 3 needs a target, and an illustrative pathway.",
    sections: [
      BOUNDARY,
      { title: "Base-year inventory", items: [
        { title: "Base year", key: "baseYear" },
        { title: "Scope 1 and 2", key: "scope12" },
        { title: "Scope 3 (categories tracked)", key: "scope3" },
      ] },
      { title: "Target boundary", items: [
        { title: "Scope 3 share of the total", key: "s3share" },
        { title: "Scope 3 target needed?", key: "s3targetNeeded" },
      ] },
      { title: "Illustrative near-term pathway", items: [
        { title: "Scope 1 and 2, cutting 4.2% a year", key: "sbtiPathway" },
        { title: "Commitment and validation", input: "Targets are submitted to and validated by the SBTi, not SA Nest." },
      ] },
    ],
  },
];

export const findFramework = (id: string) => frameworks.find(f => f.id === id);
