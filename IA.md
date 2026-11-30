# IA.md — Information architecture (draft v3)

Status: **Proposed**, 28 Nov 2026 (v3: top navigation + hero + sticky tabs; Facilities tab opens a facility; Settings is a separate page). For review by the design owner, then the product owner.
Scope of the offering: **Scope 1 and Scope 2 only.** Rules come from [PRODUCT.md](PRODUCT.md); the thinking
behind the principles is in [IDEATION.md](IDEATION.md).

---

## 1. The problem with today's IA

The old prototype gives an Org Admin **16 sidebar items in 3 groups**:

> Overview · My organisations · Facilities · People · Manager stats · Plan & usage · Organisation settings ·
> Equipment & meters · Emission sources · Data collection · GHG inventory · History · Reports · Factor library ·
> Ledger · Roles & permissions

What's wrong with it:
- **It mirrors the database.** Equipment, sources, records, factors and history are separate pages because they're separate tables.
- **Setup and daily work sit side by side.** Pages you visit once (equipment, factors, roles) compete with pages you use every month (data collection).
- **The same thing lives in three places.** "History" holds calculation history, import history and versions; the "Ledger" holds the audit trail; versions are also on records.
- **Reference material sits in the main nav.** The roles & permissions table and the factor library are documentation, not work.
- **There's no clear path.** Nothing tells you that the job is *set up → collect every month → review → report*.

## 2. What the benchmark shows

Read on 28 Nov 2026 from public docs and product pages (in-app navigation is behind logins for most vendors):

| Product | Top-level structure | Takeaway for SA Nest |
| --- | --- | --- |
| Microsoft Sustainability Manager | Setup (company profile, facilities, org structure, reporting year) · Import data · Calculate emissions · Dashboards · Reporting | **Facilities and org structure are setup, under Settings**, not daily nav. Reporting year is an organisation setting. |
| IBM Envizi | Configuring (locations, accounts, groups) · Managing (capture, approve, data quality) · Monitoring · Reporting | Locations are the core object; a monthly data grid; a data quality step. |
| Watershed | Measure · Report · Act | Job-based top level; "data lineage" is a feature, not a nav section. |
| Normative / Greenly | Collect · Dashboards · Report (merging, so IA may change) | Three pillars; guided onboarding to a first baseline. |
| Sweep, Persefoni | Collect · Measure · Report · Audit (marketing taxonomy only) | Audit trail is a promise, rarely a top-level page. |
| General B2B (Stripe, Cloudflare on Mobbin) | Daily work at the top; *Manage account* (members, billing, audit logs, settings) grouped at the bottom | Separate "work" from "admin" in the sidebar. |


**The common pattern:** a small, job-based top level (**collect → see results → report**), with organisation
structure, factors, users and audit pushed into setup or settings.

## 3. Proposed IA (v3)

v3 replaces the sidebar with a **top navigation + hero banner + sticky tabs** shell (see DESIGN.md §12 for the
visual direction). Decided with the design owner on 28 Nov 2026:

- A **top navigation bar** with the SA Nest logo and global items.
- A **hero banner** (standard SA Nest brand image, same for everyone) with greeting and context. When you scroll,
  the banner slides up and the **tabs stick under the top navigation**, with a proper animated transition.
- The Org Admin works across facilities with **Home** and **Facilities** tabs; choosing a facility opens it.
- **Settings is a separate page**, not a tab. It holds People and access, facility management and everything else administrative.
- An **Engineer with one facility** sees just that facility's name. No picker.
- Mobile must be very intuitive (proposal in §4).

```
OUTSIDE THE APP   Sign in · Accept invitation and set password · Forgot password · Create your first organisation

TOP NAVIGATION    Left: Logo | Organisation switcher (Org Admins with several; others see the name only)
                  Right: Search ⌘K · Help · Notifications · Settings ⚙ · Avatar
HERO BANNER       Brand image · greeting and date · status chips ("24 of 31 sources submitted", "Due in 12 days")
                  · Period selector (month or reporting year)
STICKY TABS       Org Admin / CXO:  Home · Facilities · Emissions · Reports
                  Underlined tabs in a row below the banner; the row locks under the top navigation on scroll, with the
                  compact context (organisation or facility · period) on the right (DESIGN.md §12, option B)

Home              organisation-wide: needs action, progress across facilities, headline emissions, team progress
Facilities        all facilities as cards or a table with this period's progress (search, filter by city, type, status)
└── Facility      hero title becomes the facility name, with a quick switcher ▾ and "All facilities" back link
    ├── Overview          KPIs, trend, where it comes from, coverage, worth a look   (specs/facility-page.md)
    ├── Data collection   Scope 1 and Scope 2: needs data / done, add (assets inside the flow), import, history and versions
    ├── Assets            the register: vehicles, equipment, meters; add, archive, not applicable (built, specs/facility-page.md §0)
    └── People            who's assigned here; assign or invite (Org Admin)
Emissions         organisation analytics: Scope 1 / Scope 2, by facility, by category, trend, Records table and export
Reports           saved reports (organisation or facility), downloads, Periods (close and reopen)

SETTINGS (separate page, its own left menu, "Back to app")
├── Organisation          profile · Reporting setup (reporting year, base year, Scope 2 method, factor set)
├── Facilities            add, edit, archive (plan limit meter)
├── People and access     Members · Invitations · Structure · Roles explained
├── Emission factors      read-only library
├── Plan and usage        limits, usage, upgrade requests
└── Activity log          the ledger, scoped by role
```

### Two kinds of user, two shapes of the same shell
- **People who look across facilities** (Org Admin, CXO, Managers with several facilities) get Home and Facilities tabs and *open* a facility.
- **People who work inside a facility** (Engineers, Managers with one facility) live in it. The hero shows the
  facility name, and the tabs *are* the facility's tabs. With several facilities, the name becomes a picker.

### What each role sees

| | Org Admin | CXO | Manager | Engineer |
| --- | --- | --- | --- | --- |
| Hero title | Greeting + organisation | Greeting + organisation | Greeting, or facility name if one facility | **Facility name** (picker only if 2+ facilities) |
| Tabs | Home · **Organisations** · Emissions · Reports | Home · **Organisation** (their one organisation: Facilities · People, read-only) · Emissions · Reports | Home · Facilities · Emissions (own facilities) | **Overview** · Data collection · History · Reports |
| Facility view | All facilities, view only: only Engineers add data (**Needs PO**) | All, read-only | Own, read-only | Own, adds data |
| Settings ⚙ | Everything | Plan and usage, People (read-only) | Hidden | Hidden |

Org Admin **Organisations** tab (**Needs PO**): the organisations they run (up to 10) and **All organisations**
(consolidated); open one to see and add its facilities (up to 10 each), then a facility as before. The top-bar
switcher picks the same organisation, and Home, Emissions, Reports and Settings follow it.

**Generate report** (Reports tab, Org Admin and CXO, **Needs PO**): pick a standard (GHG Protocol, ISO 14064-1, GRI 305,
IFRS S1/S2, SASB, TCFD, Science Based Targets) → what it covers (all organisations, one organisation or a facility;
a month, the year so far or a full year) → preview, with each item marked From SA Nest data / Add before publishing /
Not tracked → download (printable HTML, save as PDF), CSV, or save to Reports (Org Admin). Code: `mock/frameworks.ts`,
`lib/inventory.ts`, `lib/report-doc.ts`, `reports/report-builder.tsx`.

Engineer tabs: **Overview** (facility KPIs, the default) · **Data collection** (this month's checklist) · **History** (everything they've entered) · **Reports** (this facility's months and saved facility reports, read-only; never organisation reports. **Needs PO**).

**Built (28 Nov 2026):** `web/` has a sign-in screen with one-click demo roles and each role's shell and Home:
Platform Admin (Sara), Org Admin (Omar), CXO (Layla), Manager (Ahmed), Engineer with two facilities (Yusuf, facility
picker) and with one facility (Priya, no picker). The other tabs show what that role will find there. The rules live in
`web/src/lib/roles.ts`; changing a tab list there changes the app.

### Where the old pages went

| Old page | New home |
| --- | --- |
| Overview | Home tab (role-specific) |
| My organisations | Organisation switcher in the top navigation |
| Facilities | Facilities tab (list) → facility view · add/archive in Settings › Facilities |
| People | Settings › People and access; assignment on the facility's People tab |
| Manager stats | Home: "Team progress" |
| Plan & usage | Settings › Plan and usage, plus limit meters where you add things |
| Organisation settings | Settings › Organisation |
| Equipment & meters | Assets: picked or added inside the Add flow; listed on Facility › Assets |
| Emission sources | An asset + what it uses; shown in Facility › Data collection |
| Data collection | Facility › Data collection (Engineers' default tab) |
| GHG inventory | Emissions tab |
| History | Versions in Facility › Data collection · Engineer History tab · audit in Settings › Activity log |
| Reports | Reports tab |
| Factor library | Settings › Emission factors |
| Ledger | Settings › Activity log ("My activity" in the avatar menu) |
| Roles & permissions | Settings › People and access › Roles explained |

### Platform Admin (SA-NEST console)
Same shell, different tabs: **Home · Organisations · Requests**, with Settings holding Plan tiers, the emission factor
library (Needs PO) and the Activity log.

## 4. Mobile (proposal)

Engineers on site are the main mobile users, so mobile is designed around submitting data.

| Desktop | Mobile |
| --- | --- |
| Top navigation | Compact app bar: logo, facility or organisation name, notifications, avatar |
| Hero banner | Short: greeting and one status line; the brand image becomes a thin strip or is dropped |
| Tabs | **Bottom tab bar** (max 4, icon + label), always reachable by thumb |
| Facility sub-tabs | Horizontally scrollable segmented control under the app bar |
| Add data drawer | Full-height bottom sheet: numeric keypad, **camera for evidence**, "Save and next" |
| Settings | From the avatar menu |
| Tables | Become stacked cards (one source per card, status on the right) |

Engineer on mobile: open the app → checklist of missing sources → tap one → sheet → type quantity, snap the meter
or invoice → **Save and next** → done state. No more than 2 taps from opening the app to typing a number.

## 5. Questions still open on this shell

| Question | Leaning |
| --- | --- |
| Does Emissions stay a tab, or is Home enough for organisation-level numbers? | Keep it: Home answers "what needs me", Emissions answers "how are we doing" |
| Facilities tab: cards or a table? | Cards up to ~12 facilities, a table above that (with a toggle) |
| Where are assets set up? | Inside the Add flow (Org Admin, and Engineers at their own facilities: **Needs PO**), or Facility › Assets. Never a separate setup step |
| Default tab when an Org Admin signs in | Home |
| Is the period selector in the hero or the sticky bar? | Both: full in the hero, compact in the sticky bar |

## Build status (28 Nov 2026)

All tabs in this IA are built in `web/` on mock data: Home (every role, live numbers), Facilities and the facility page
(Overview, Data collection, Assets, People), Emissions (totals, trend, drill-down facility → activity → asset → records,
CSV export), Reports (close / reopen months with a readiness check, saved snapshots), Settings (People, Facilities, Plan),
Engineer Data collection / Overview / History, and the SA-NEST console (Organisations, Requests). Not yet: notifications,
search, the organisation profile form, Arabic, real PDF reports.

## 6. Gaps this IA now covers

Things the requirements or the old prototype didn't place anywhere:

| Gap | Where it goes |
| --- | --- |
| Sign in, accept invitation, set and reset password, create the first organisation | Outside the app shell |
| Personal profile, password, notification preferences, language | Account menu › Profile |
| Help, methodology explainer, contact SA-NEST | Account menu › Help, plus "How is this calculated?" links |
| Notifications (invitations, reminders, plan changes, period closed) | Top bar |
| Reporting setup: reporting year, base year, Scope 2 method, factor set | Settings › Organisation |
| Central sources not tied to a site (fleet, head office) | "Organisation-wide" in Facilities |
| Category coverage and not-applicable decisions | Facility › Assets (and when archiving the last asset of a category) |
| Export for read-only organisations and auditors | Export on Emissions › Records and on every report |
| Archived facilities, deactivated people | Filters on Facilities and People, never deleted |

## 7. Open questions this raises

| Question | Why it matters | Owner |
| --- | --- | --- |
| **Scope 2 market-based inputs.** Where do supplier-specific factors, green tariffs or energy certificates go? | Market-based Scope 2 needs them; without them it equals location-based | PO |
| Do periods have due dates and reminders? | Needed for "due 10 Dec" on the Engineer checklist and for nudges | PO |
| Refrigerants: do sites report top-ups (kg added) or a full mass balance? | Changes the Fugitive emissions entry form | PO + clients |
| Is a meter register needed for clients with many meters per site? | We replaced it with a field | Clients |
| Do SA-NEST staff manage the emission factor library? | Puts it in the Platform Admin console | PO |
| An audit or assurance pack (all records, evidence and factor versions for one year)? | Useful for third-party verification, could live in Reports | PO, later |

## 8. Deliberately left out of V1

| Not in V1 | Where it would go later |
| --- | --- |
| Scope 3 | **Built (prototype, Needs PO):** a third scope in the Data collection switch, the Add flow, Emissions (filter and tile), Home, facility Overview, History, Reports and CSV |
| Framework reports (GRI, IFRS S2, CDP…) | Inside Reports |
| Targets and reduction actions | A new "Targets" item in the sidebar |
| AI assistant | Contextual (facility Data, import, Emissions), not a nav item |
| Integrations, API, connectors | Settings |
| Organisation branding (V2) | Settings › Branding |
| Custom dashboards | Not planned; the role homes and Emissions cover it |
