# Facility page: Overview tab and Add data

Status: **Built (Phase 6)**, 28 Nov 2026, in `web/src/components/sa-nest/facilities/`. Section 0 describes what was built;
sections 1–6 are the earlier lo-fi proposal, kept for reference (Add is now the full-view modal in `specs/add-data-flow.md`). Part of the v3 IA in [../IA.md](../IA.md), where the facility view is the home of data. In v3 the facility name sits in the hero banner and these tabs become the sticky tabs.
Rules referenced are in [../PRODUCT.md](../PRODUCT.md).

## 0. As built (Phase 6)

**Facilities tab** (Org Admin, CXO, Manager; `can(user, "facility.view")`)
- Cards per facility: name, type, location, completeness (hatched = missing), tCO₂e this month, "N missing" / "Complete",
  "N estimated", Engineers and Managers. Managers see only their facilities ("Your facilities").
- **Organisation-wide** as its own dashed card below (Org Admin and CXO only): the vehicle fleet and central sources,
  "The Org Admin enters this data".

**Facility page**: back link and breadcrumb · the facility card once · a view-only notice for CXOs and Managers · tabs:

| Tab | Content |
| --- | --- |
| Overview | This month so far (tCO₂e, from N of M sources) · Scope 1 · Scope 2 · Still missing (and estimates to replace) · "Where this month's emissions come from": one row per activity with assets, N of M in, a bar (Scope 1 purple, Scope 2 green), tCO₂e; not-applicable rows with reason · intensity per m² |
| Data collection | The Engineer's screen without its facility card: Scope 1 / Scope 2 switch inside the card, Needs data / Done, records with History. Add and Import only for people who can add here. |
| Assets | The register by Vehicles · Equipment · Meters: picture, name, ID, kind, fuel / refrigerant / supplier, vehicle unit, what it reports, added by and when, this month's status. Org Admin: **Add asset** (pick what it reports, then the same inline form as the Add flow) and **Archive** (confirm; stops asking for data, records stay and show "Archived" in the history). Not-applicable categories with reason and who set them. Archived assets in a collapsed list. |
| People | Managers and Engineers with role and status; warns when no Engineer is assigned. Assigning happens in Settings → People. Not shown for Organisation-wide. |

**Archiving the last asset of a category** (decided 28 Nov 2026): the confirmation says it is the last one for that
category and offers **"Mark {category} as not applicable here"**, ticked by default, with a required reason. Unticked, it
warns that nothing covers the category and it will be flagged. N/A marks record who and when (`lib/assets.ts`
`markNotApplicable`). **Adding an asset** for a category clears its N/A mark; Add asset lists N/A categories as
"now not applicable" so a returning chiller can be added.

---

## 1. Page frame (all tabs)

**Header** (always visible)
- Breadcrumb: Facilities › *Doha Hotel*
- Facility name · status badge (Active / Archived) · type and city · Managers and Engineers (avatars, links to the People tab)
- Actions, by role: **Add data** (primary) and **Import** for Engineers assigned here and Org Admins. Nobody else sees them.
- **Status line:** "November 2026 · 412.6 tCO₂e · 8 of 10 sources submitted". It follows the period in the top bar.

**Tabs (IA v3):** Overview · Data collection · Sources · People. For Engineers: Data collection · Overview · History.

Decision: the full KPI cards live on **Overview only**. The other tabs keep the one-line status, so the Data tab
stays focused on entering data.

## 2. Overview tab

Answers three questions in order: *How much? Where from? Can I trust it?*

| Block | Content | Notes |
| --- | --- | --- |
| **KPIs** (4 cards) | This month tCO₂e (with "2 sources missing") · Year to date (reporting year) · Intensity (kgCO₂e per m²) · Change vs last month | Intensity needs floor area on the facility (the old data had it). Change is like-for-like: only sources present in both months. |
| **Monthly emissions** | 12-month stacked bars, Scope 1 and Scope 2 | Incomplete months are visibly marked (dashed outline and lighter fill), never shown as a drop. |
| **Where it comes from** | Share by source, coloured by scope | Click a row → Data tab, focused on that source. |
| **Data coverage** | This month's progress bar, missing sources with the person responsible, category assessment ("All 8 categories assessed · 1 not applicable") | Org Admin: Add for them or assign. Manager: **Remind** (Needs PO). |
| **Worth a look** | Up to 3 plain-language insights: big changes, sources missing for 2+ months, data entered by deactivated users | Rule-based in V1, a natural home for AI later. Never more than 3. |

Not on Overview: the source list (Data tab), setup (Sources tab), people (People tab).

### Overview states
- **New facility, no sources:** empty state "Set up what this facility uses" → Sources tab, with suggested sources for the facility type.
- **Sources but no data yet:** KPIs show "No data yet", the coverage block becomes the main call to action.
- **Archived facility:** read-only banner; history still visible and exportable.
- **Read-only organisation or closed period:** banner with the reason; no Add data.
- **Manager / CXO:** the same page without edit controls.

## 3. Add data

### Entry points
1. **"Add" on a missing source row** (Data tab, Overview coverage, Engineer Home checklist): opens the drawer with source and month pre-filled. *The most common path.*
2. **Header "Add data":** opens the drawer with a source picker, grouped by Scope 1 / Scope 2 → category, missing sources first.
3. **Import:** spreadsheet flow for many values at once (see §4).
4. **Edit on a submitted row:** the same drawer in revision mode (see below).

### The drawer (right side, keeps the facility visible behind it)
| Field | Behaviour |
| --- | --- |
| Source | Pre-filled, or a picker. Shows scope and meter ID. |
| Month | Defaults to the top-bar period. Earlier open months allowed; closed months disabled with the reason. |
| Quantity | Number with the source's **fixed unit** inside the field. Required unless "Nothing used" is ticked. |
| **Nothing used this month** | Records an explicit 0 (complete), so "missing" and "zero" never get confused. |
| Live calculation | "11,200 TRh × 0.65 kgCO₂e = 7.28 tCO₂e", with the factor set version and a "How is this calculated?" link. |
| Sanity check | Compares with last month and the 12-month average. Above 2× or below 0.4×: a warning ("Check the unit?"). **Never blocks saving.** |
| Evidence | Optional but encouraged: drop an invoice PDF or meter photo (camera on mobile). |
| Note | Free text, e.g. the invoice number. |
| Actions | **Save** · **Save and next missing** (moves straight to the next missing source, for a monthly round) |

After saving, the row turns Submitted with its tCO₂e, the KPIs update, and a toast offers **Undo** for a few seconds.

### Revision mode (editing a submitted value)
- Shows the current value, who entered it and when.
- **Reason for change** is required ("Corrected after invoice arrived").
- Saving creates a new version; the old one stays in the source's history. The row shows "Revised".

### Several entries in one month (**Decide**)
Fuel often arrives as several deliveries. Options:
- (a) One monthly total per source (the user adds them up). Simplest.
- (b) **"Add another entry"** in the drawer: several line items, each with its own evidence, summed into the month. Leaning (b): it matches how invoices arrive, and the old prototype supported multiple references.

### Who can add
| Role | Can add data here? |
| --- | --- |
| Engineer assigned to this facility | Yes |
| Org Admin | Yes, anywhere |
| Manager, CXO | No. They see the page without Add or Edit. |
| Anyone, in a closed period or read-only organisation | No. A banner says why and who can change it. |

### Source-specific forms (detail later)
- **Refrigerants:** gas type comes from the source; quantity is kg topped up. (Open: top-ups vs full mass balance, see IA.md §7.)
- **Grid electricity:** kWh. Market-based inputs (supplier factor, green tariff) are an open question, see IA.md §7.
- **Mobile combustion:** litres by fuel type.

## 4. Import (outline only)
1. **Download template**, pre-filled with this facility's sources and the selected month.
2. **Upload** CSV or XLSX.
3. **Review:** valid rows, plus rows with problems explained in plain language ("Unit should be kWh") and a fix-or-skip choice.
4. **Import** the valid rows. Each becomes a submitted value (or a new version, with "Imported from file.xlsx" as the reason).
5. The import shows in the facility's Activity tab.

## 5. Arc components (see DESIGN.md §6)
Tabs · Metric card · Bar chart · Progress · Badge · Drawer · Number field · Checkbox · File dropzone · Textarea ·
Toast (Undo toast is Pro) · Alert · Empty state · Timeline (version history) · Stepper (import).

## 6. Open questions
| Question | Owner |
| --- | --- |
| Several entries per month (option a or b above)? | Design |
| Is floor area mandatory, so intensity can always show? | PO |
| Managers' **Remind** button (needs reminders in the product)? | PO |
| Which factor set and version are shown to users, and where do they come from? | PO |
