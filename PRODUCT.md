# PRODUCT.md — SA Nest application

What SA Nest is, who uses it, the rules it must follow and the words we use. This is the source of truth for
*what* we build. How it looks lives in [DESIGN.md](DESIGN.md). Ideas still being explored live in [IDEATION.md](IDEATION.md).

Sources: `original/SA-NEST_User_Hierarchy_and_Workflows.pdf` (V1 requirements, Nov 2026), `HANDOFF.md`
(decisions confirmed by the product owner on 27 Nov 2026), the original prototype in `original/`, and the
marketing site's briefs in `../sa-nest-landing/docs/`.

---

## 1. The product in one paragraph

SA Nest is a carbon accounting and sustainability reporting platform for organisations in Qatar and the GCC.
Teams record activity data (fuel, electricity, cooling, refrigerant and so on) for each facility, every month.
SA Nest turns that data into a greenhouse-gas inventory (tCO₂e by scope) that the organisation can trace and
defend, and reuses the same approved data across reports. The public promise on the landing page is
**Measure once → Report many times → Stay ready.**

## 2. Where we are

| Stage | Status |
| --- | --- |
| V1 · User hierarchy | Requirements done. A throwaway prototype exists in this repo (`index.html`, `js/`, `css/`). **We are not building on it.** It is reference for the rules only. |
| V1 · Core GHG features | Scope 1 and 2 measurement, data collection, inventory, reports. Partly sketched in the original prototype; to be designed properly. **Prototype (30 Nov 2026): Scope 3 added for four categories, Needs PO** (see §7). |
| V2 · Organisation branding | Logo, colours, display name and email sender per organisation. Not started. |
| Later (promised on the landing page) | The rest of Scope 3, multi-framework reports (GRI, IFRS S1/S2, SASB, TCFD), AI assistance, ratings readiness, Arabic. |

We are starting the application **from scratch**: new information architecture, new flows, new visual design,
built with the Arc UI library (see DESIGN.md). Phase 1 is ideation.

## 3. Who uses it

Five roles. One role per person. Only the Org Admin creates users and facilities.

| Role | Who they are in real life | How often they use it | What they need from SA Nest |
| --- | --- | --- | --- |
| **Platform Admin** | SA-NEST staff | Occasionally | See every customer organisation's plan, usage and status. Set plans, invite the first Org Admin, handle upgrade requests. **Never sees an organisation's data.** |
| **Org Admin** | Sustainability lead, ESG manager, or an outside consultant running several client organisations | Daily during setup and month-end, weekly otherwise | Set up the organisation, facilities and people. Keep data complete by assigning Engineers. Close periods. Produce reports. Can do anything the other organisation roles can, **except enter data** (only Engineers do, **Needs PO**, 30 Nov 2026). |
| **CXO** | CEO, CFO, CSO, board-facing executive | Monthly or before a board or disclosure deadline | The headline footprint, the trend, how complete and trustworthy the numbers are, and the report to download. Read-only. |
| **Manager** | Facility or operations manager | Weekly, more at month-end | Know which of their facilities are missing data this period and which Engineers are behind. Read-only on data. |
| **Engineer** | Site engineer, technician, facilities or utilities staff | Monthly, often on site | Know exactly what to submit this month, submit it quickly (type it, or upload a spreadsheet), attach evidence, and be done. |

### The Org Admin can administer several organisations
One Org Admin can create and run several organisations (each with its own plan, facilities and people). This is
the consultant use case: the original prototype called it the "consultant console". Everyone else belongs to
exactly one organisation.

**Organisations tab (prototype, 30 Nov 2026, Needs PO):** the Org Admin's Facilities tab becomes **Organisations**:
the list of organisations they run, **All organisations** (every organisation's data consolidated), and each
organisation's own facilities. The Org Admin adds organisations (**up to 10**) and facilities inside each one (**up to
10 per organisation**). The organisation chosen there, or in the top-bar switcher, is what Home, Emissions, Reports
and Settings show; All organisations consolidates them.

### The structure, using the document's example
```
Platform Admin (SA-NEST)
└── Org Admin ── administers Organisation 1 and Organisation 2
    └── Organisation 1
        ├── CXO (read-only, whole organisation)
        ├── Manager A ── oversees Facility 1 and Facility 2
        ├── Manager B ── oversees Facility 2 (shared with Manager A)
        ├── Engineer A ── reports to Manager A · uploads to Facility 1 and 2
        └── Engineer B ── reports to Manager B · uploads to Facility 2
```
- A Manager can oversee several facilities; a facility can have several Managers.
- An Engineer can upload to several facilities and reports to **exactly one** Manager, chosen by the Org Admin.

## 4. Permission matrix (must be kept)

✓ = across the organisation (all organisations, for the Platform Admin) · **Own** = assigned facilities only · — = not available

| Action | Platform Admin | Org Admin | CXO | Manager | Engineer |
| --- | --- | --- | --- | --- | --- |
| Create an organisation | — | ✓ | — | — | — |
| Set or change a plan; suspend or reactivate an organisation | ✓ | — | — | — | — |
| View plan and usage | ✓ | ✓ | ✓ | — | — |
| Edit organisation settings | — | ✓ | — | — | — |
| Add, edit or archive facilities | — | ✓ | — | — | — |
| Add assets (vehicles, equipment, meters) **Needs PO** | — | ✓ | — | — | Own |
| Archive assets; mark a category not applicable **Needs PO** | — | ✓ | — | — | — |
| Invite the first Org Admin | ✓ | — | — | — | — |
| Invite Org Admins, CXOs, Managers and Engineers | — | ✓ | — | — | — |
| Assign Managers / Engineers to facilities | — | ✓ | — | — | — |
| Change a role; deactivate or reactivate a user | — | ✓ | — | — | — |
| View the people list | — | ✓ | ✓ | Own | — |
| Upload or enter activity data **Needs PO** (was ✓ for the Org Admin) | — | — | — | — | Own |
| View data and dashboards | — | ✓ | ✓ | Own | Own |
| View every Manager's stats | — | ✓ | ✓ | — | — |
| View and download organisation reports | — | ✓ | ✓ | — | — |

- A Manager's "own" people are their direct reports plus Engineers and Managers at their facilities.
- Organisation-level emission sources (not tied to a facility, e.g. a central vehicle fleet) are visible and editable only by ✓ roles.
  The **vehicle fleet belongs to the organisation** ("Organisation-wide"), not to a facility: the CXO sees it read-only, Managers and Engineers don't see it. **Needs PO**
  **Open (30 Nov 2026):** now that only Engineers enter data, nobody can enter Organisation-wide data (fleet, business travel), and facilities with no Engineer can't collect data. Options: let the Org Admin assign Engineers to Organisation-wide, or keep an exception for it.
- Assets are added **inside the Scope 1 and 2 flow** (pick an existing one, or add a new one on the spot), never in a separate setup step. The Org Admin, and Engineers at their own facilities, can add one (Engineers know what's on site); Managers and CXOs pick from what's there. Archiving and "not applicable" stay with the Org Admin. Organisation-wide assets (the fleet) stay Org Admin only. **Needs PO** (changed 30 Nov 2026 at the designer's request)
- Report scope: a facility report covers one facility; an organisation report covers all facilities in the organisation.

## 5. Business rules (must be kept unless the product owner changes them)

### Plans and limits
- **Needs PO:** the prototype limits an Org Admin to 10 organisations and 10 facilities per organisation, in place of
  the plan's facility count below. How this fits with each organisation's plan tier is open.
- A **plan** is a named tier (set by SA-NEST) with limits for: facilities, Org Admins, CXOs, Managers (counted once
  per organisation), Engineers **per facility**, plus a start and end date. The Platform Admin can override any limit
  for one organisation.
- At a limit, **adding is blocked and the limit is shown**. The Org Admin can send an upgrade request; the Platform
  Admin raises the limit or changes the plan, and it applies immediately.
- **Lowering a limit never deletes anything.** The organisation just can't add more until it's under the limit.
- Pending invitations count toward limits. Cancelled or expired invitations, deactivated users and archived facilities don't.
- An Engineer counts toward the Engineer limit at **every** facility they're assigned to.

### Organisation states
| State | How it gets there | What people can do |
| --- | --- | --- |
| Awaiting plan | Org Admin just created it | Edit the organisation profile only |
| Active | Platform Admin applied a plan | Everything their role allows |
| Suspended | Platform Admin stopped the plan | Sign in, view, export, edit the profile. Nothing else. |
| Expired | Past the plan's end date (calculated, never stored) | Fully read-only: sign in, view, export |

### User states
| State | How | Can sign in | Uses a seat |
| --- | --- | --- | --- |
| Invited | An Org Admin or Platform Admin sent an invitation | No | Yes |
| Active | Accepted and set a password | Yes | Yes |
| Expired | Didn't accept within **7 days**; the inviter can resend | No | No |
| Deactivated | Org Admin deactivated them; can be reactivated | No | No |

- Deactivation signs the person out at once and frees their seat. Their uploads and history stay under their name.
- Deactivating a Manager requires choosing a replacement Manager for their direct reports.
- Reactivating an Engineer whose Manager is gone requires choosing a new reporting Manager.
- **Each organisation keeps at least one active Org Admin.** The last one can't be deactivated.
- Engineers with no facility appear in an "Unassigned" list for the Org Admin.
- Access changes take effect immediately. Past uploads stay with the facility and keep the uploader's name.

### Data
- **No review step in V1.** Data counts the moment it's saved and is visible straight away to the facility's
  Managers, the CXO and the Org Admin. Corrections create a new version; every version is kept with a reason.
- **Missing is not zero.** A source with no data for a period is shown as missing, never counted as 0.
- Every emission category must be either covered by a source or marked **not applicable with a reason**.
  Archiving the last asset of a category asks to mark it not applicable (with a reason); adding an asset to an N/A category makes it apply again. **Needs PO**
- A closed period is read-only until the Org Admin reopens it.
- **Vehicles report fuel (litres) or distance (km).** Fuel is preferred; distance uses an average factor for the vehicle type and fuel. Each record keeps the unit it was entered in. **Needs PO**
- **Electricity can be estimated** when the bill isn't in yet: floor area × an average for the facility type (kWh per m² per month).
  An estimate counts as submitted (so it isn't missing) but is always labelled **Estimated**, shown as such in totals and reports, and warned as less accurate for audit.
  Replacing it with the bill saves a new version (reason "Actual bill received") and keeps the estimate in the history. **Needs PO**

### Ledger (activity log)
Everything is recorded (sign-ins, invitations, assignments, role changes, uploads, plan changes) with who and when.
Nobody can edit an entry. Each role sees only its own scope, never activity of roles above it:

| Role | Sees |
| --- | --- |
| Platform Admin | Every organisation's activity and SA-NEST staff actions, never the data itself |
| Org Admin | Everyone in the organisation |
| CXO | Everyone in the organisation except Org Admins |
| Manager | Their own actions plus Engineer activity at their facilities |
| Engineer | Their own actions only |

## 6. Core workflows (from the requirements)

| # | Workflow | Who |
| --- | --- | --- |
| 1 | **Onboard an organisation**: Platform Admin sets plan terms and invites the first Org Admin → Org Admin accepts and sets a password → creates the organisation (name, country) → Platform Admin applies the plan → organisation is Active | Platform Admin, Org Admin |
| 2 | **Set up the organisation**: complete profile → add facilities (up to the limit) → invite CXO and Managers → assign Managers to facilities | Org Admin |
| 3 | **Staff a facility**: invite each Engineer → choose one reporting Manager → assign facilities | Org Admin |
| 4 | **Upload data**: sign in → choose an assigned facility → enter or upload activity data. It appears for that facility's Managers and the CXO | Engineer (Org Admin anywhere) |
| 5 | **Change an assignment**: add/remove Managers on a facility; change an Engineer's facilities or Manager | Org Admin |
| 6 | **Remove someone**: deactivate → reassign direct reports if a Manager | Org Admin |
| 7 | **Reach a plan limit**: blocked with the limit shown → upgrade request → Platform Admin raises it | Org Admin, Platform Admin |

The proposed end-to-end journeys for the new design are in [IDEATION.md](IDEATION.md).

## 7. Glossary

| Term | Meaning |
| --- | --- |
| Organisation | A customer company. Has its own plan, facilities, people and data. |
| Facility | One physical site where activity data is recorded (a hotel, hospital, office, plant). Can have optional **zones** (e.g. Kitchen, Plant room). |
| Organisation-level | Data not tied to a facility, e.g. a central vehicle fleet. |
| Asset | A physical thing at a facility (or Organisation-wide) that uses fuel, refrigerant or energy: a **vehicle** (car, van, truck, bus, motorbike, forklift), a piece of **equipment** (generator, boiler, chiller, AC unit, cooker) or a **meter** (electricity, district cooling, heat). Saved in the facility's register and offered again next time. |
| Activity type | What is being reported for an asset, e.g. "Fuel in equipment", "Vehicle fuel or distance", "Refrigerant top-up", "Grid electricity". Sets the scope, category, units and factor. What an asset *uses* (tick boxes) decides which activity types it needs. |
| Emission source | An asset plus one activity type, e.g. "Generator DG-001 · diesel at Doha Hotel". The thing that needs data each month. |
| Activity data / record | A quantity for one source in one period (e.g. 500 L diesel in Nov 2026), with evidence and a version history. Marked **actual** or **estimated**. |
| Emission factor | Converts activity to emissions (e.g. 2.68 kgCO₂e per litre diesel). Comes from versioned factor sets. |
| tCO₂e | Tonnes of CO₂ equivalent. Emissions = quantity × factor ÷ 1000. |
| Scope 1 | Direct emissions: stationary combustion, mobile combustion, fugitive (refrigerants), process. |
| Scope 2 | Purchased energy: electricity, cooling, heat, steam. Reported location-based, optionally also market-based. |
| Scope 3 | Value-chain emissions caused by the organisation's activity but outside its walls. **Prototype, Needs PO:** four categories, reported monthly like Scope 1 and 2 (see below). |
| Period | A reporting month (`YYYY-MM`). Can be closed (read-only) and reopened by the Org Admin. |
| Inventory | The calculated footprint for a period and scope of locations. |
| Report snapshot | A saved, dated copy of an inventory for an organisation or facility. |
| Plan / tier / limit | What an organisation has bought; see §5. |
| Seat | A place under a role limit. Invited and Active users use one. |
| Ledger | The tamper-proof activity log; see §5. |

### Emission categories in V1
- **Scope 1**: Stationary combustion (diesel, LPG, natural gas) · Mobile combustion (petrol, fleet diesel) ·
  Fugitive emissions (R-410A, R-134a) · Process emissions (directly measured CO₂)
- **Scope 2**: Purchased electricity (with a market-based factor) · Purchased cooling (district cooling, common in
  Qatar) · Purchased heat · Purchased steam
- **Scope 3 (prototype, Needs PO)**: four GHG Protocol categories that suit hotels and clinics and can be collected
  monthly, through the same register → monthly record flow:
  - Cat 1 Purchased goods and services: **water supply** (m³, from the water meter) and **purchases** (spend in QAR,
    per supplier group: food and drink, goods, services; spend-based factors)
  - Cat 5 **Waste** generated in operations (tonnes per waste contract; the factor follows the treatment: landfill,
    recycling, compost, incineration)
  - Cat 6 **Business travel** (flights, passenger-km from the travel agency; usually Organisation-wide)
  Suppliers and contracts are a fourth register next to vehicles, equipment and meters. Totals include Scope 3, and
  every screen also shows each scope on its own. Scope 3 factors in the prototype are demo values like the rest.
  Open: which further categories (commuting, fuel- and energy-related, upstream transport), and whether totals
  shown to CXOs should lead with Scope 1 + 2.

Factor values in the old prototype are **invented demo values**, not verified Qatar factors.

## 8. Context and constraints

- **Market:** Qatar and the GCC first. Relevant frameworks: GHG Protocol, ISO 14064-1, IFRS S1/S2 (applies to some
  Qatari listed entities, banks and insurers from FY2026), QFMA ESG disclosure, GRI. Never claim certification,
  endorsement or guaranteed compliance.
- **Language:** English first, Arabic-ready (right-to-left layout must be possible later).
- **Trust is the product.** Numbers must be traceable: who entered what, when, from what evidence, with which
  factor version. This is why the ledger, versions and "missing is not zero" exist.
- **Prototype first.** The new build starts on mock data in the browser. A real backend, sign-in, email and a
  tamper-proof ledger come later.

## 9. Open questions

| Question | Owner | Notes |
| --- | --- | --- |
| Who can edit and publish organisation branding (V2)? | Product owner | From the requirements document |
| Should Managers be able to flag or comment on an upload, even without a review step? | Product owner | See IDEATION.md |
| Do periods have due dates and reminders? | Product owner | Not in the requirements; needed for a real monthly cycle |
| Which reports are in V1 (a GHG inventory only, or framework-shaped reports)? | Product owner | Landing page promises multi-framework reports. **Prototype (30 Nov 2026):** Reports › Generate report lays the inventory out in GHG Protocol, ISO 14064-1, GRI 305, IFRS S1/S2, SASB, TCFD or SBTi structure, marking each item as filled from data, to add, or not tracked. Never claims assurance or endorsement. Disclosure references need checking against the current standards. |
| Arabic at launch, or later? | Product owner | Affects component choice (RTL) |
| Who maintains the emission factor library and its versions? | Product owner | Probably SA-NEST staff |
| Where do the electricity estimate averages (kWh per m² by facility type) come from? | Product owner | Prototype uses invented values |
| Can an estimate be used for district cooling and heat too, or electricity only? | Product owner | Prototype: electricity only |
| Can a month be closed with data still missing? | Product owner | Prototype: yes, after a readiness check, with a required reason; missing stays missing (never 0) |
| Year-on-year change: like-for-like (assets reporting in both years, closed months) or all assets? | Product owner | Prototype: like-for-like, labelled as such |
| Upgrade approval: does SA-NEST pick the plan, or approve exactly what was asked? | Product owner | Prototype: approving a facilities request moves to the smallest plan that fits |
| Organisation settings beyond name and country (industry, consolidation approach, reporting standard, financial year start)? | Product owner | The original prototype had these |
