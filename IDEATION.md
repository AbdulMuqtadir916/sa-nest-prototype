# IDEATION.md — Shaping the new SA Nest app

Phase 1 of the from-scratch rebuild. This is a working document: proposals, options and the reasoning behind
them, to be challenged and decided. Once something is decided, move it into [PRODUCT.md](PRODUCT.md) (what) or
[DESIGN.md](DESIGN.md) (how it looks).

Status key: **Proposed** (my recommendation, not agreed) · **Option** (to compare) · **Needs PO** (needs the product owner, because it changes a rule)

---

## 1. What the old prototype teaches us

The old prototype proves the rules work, but it's organised around **the system's data model**, not around
**what each person is trying to get done**:

- The sidebar is a list of modules (Equipment & meters, Emission sources, Data collection, GHG inventory,
  History, Factor library). An Engineer who just wants to submit this month's numbers has to know that "Data
  collection" is where that happens, then filter by facility and period.
- Facility and period filters repeat on every page and reset the mental context each time.
- Setup objects (equipment, sources, factors) sit at the same level as daily work, so the app feels like a database.
- "What's missing" is calculated but buried. Nobody is told what needs them.
- Blocked actions (plan limits, read-only states, closed periods) mostly surface as toasts *after* the click.

**The rebuild's job:** each person opens SA Nest and immediately sees what needs them, can do it in as few
steps as possible, and can trust every number they see.

## 2. Product principles (Proposed)

1. **Start with "what needs me now".** Every role lands on a home built around their next action, not a generic dashboard.
2. **The month is the heartbeat.** Work happens in monthly periods. The current period is always visible and
   everything is framed as "this period: X of Y done".
3. **The facility is the home of data.** Sources, meters, people and data all belong to a facility. Setup lives
   inside the facility, not in global modules.
4. **Missing is not zero, so make completeness visible everywhere.** Progress, gaps and "not applicable"
   decisions are first-class, not hidden in a report.
5. **Never a dead end.** If something is blocked (limit, read-only, closed period, role), say why *before* the
   click and offer the next step ("Request upgrade", "Ask your Org Admin", "Reopen period").
6. **Every number is traceable.** Any figure opens to its records → versions → evidence → factor → who and when.
7. **Guide setup, never show a blank screen.** Empty states teach and offer the first action.
8. **Show only what the role can use.** Hide what a role can never do; disable-with-reason what they *could* do in another state.

## 3. The mental model

```
Organisation ─┬─ Facilities ── Sources (+ optional meters/equipment) ── Monthly records (versions, evidence)
              │                                                              │
              └─ Organisation-level sources ─────────────────────────────────┤
                                                                             ▼
                                         Period (month) ──► Inventory (tCO₂e by scope) ──► Reports
People ── assigned to facilities (Managers oversee, Engineers submit)
```

Two lenses run through the whole app:
- **Where** (organisation → facility), chosen with the organisation switcher and facility pages.
- **When** (the period), chosen once in the top bar and remembered.

## 4. Information architecture (Proposed)

A global top bar plus a role-tailored sidebar. Same building blocks for everyone; each role sees only its own items.

**Top bar (everyone in an organisation):** organisation switcher (Org Admins with several organisations) ·
period selector ("November 2026 · Open") · search / command palette (⌘K) · notifications · user menu.

| Sidebar item | Platform Admin | Org Admin | CXO | Manager | Engineer |
| --- | --- | --- | --- | --- | --- |
| **Home** (role-specific, see §5) | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Data**: submit and track this period's activity data | — | ✓ all | ✓ view | ✓ view (own) | ✓ submit (own) |
| **Emissions**: inventory, trends, breakdown by scope, category and facility | — | ✓ | ✓ | ✓ own | ✓ own |
| **Reports**: snapshots, period close, downloads | — | ✓ | ✓ | — | — |
| **Facilities**: list + facility pages (overview, sources & meters, data, people) | — | ✓ | ✓ view | ✓ own | ✓ own |
| **People**: list and structure | — | ✓ | ✓ view | ✓ own team | — |
| **Activity** (the ledger, scoped by role) | ✓ | ✓ | ✓ | ✓ | ✓ (mine) |
| **Organisation**: profile, plan & usage, settings | — | ✓ | plan view | — | — |
| **Organisations / Plans / Requests** (SA-NEST console) | ✓ | — | — | — | — |
| **Factor library**: reference, inside Help or Emissions | — | ✓ | ✓ | ✓ | ✓ |

Notes:
- Equipment & meters and emission sources move **inside the facility page** ("Sources & meters" tab). A global
  list can stay as a filter view for Org Admins.
- "History" splits: data versions live on each record; the audit log becomes **Activity**.
- A **Portfolio** page ("All organisations") is an Option for Org Admins with several organisations (the consultant case).

## 5. Role homes (Proposed)

### Engineer: "Your November submissions"
- A checklist of every source at their facilities that needs data this period, grouped by facility:
  status (Missing / Submitted / Not applicable), last month's value as a hint, quick inline entry.
- Progress at the top ("7 of 10 submitted · due 10 Dec"). Primary actions: **Enter data**, **Import spreadsheet**.
- Recently submitted, with "Edit" (creates a new version with a reason).
- Done state: "All November data submitted for Doha Hotel. Nice work." Nothing else competes for attention.

### Manager: "Your facilities this period"
- One card or row per assigned facility: completeness, tCO₂e so far, change versus last month, Engineers and their progress.
- "Needs attention": missing sources, Engineers who haven't started, unusual values (e.g. +40% versus last month).
- Their team (direct reports + people at their facilities) with last activity.

### Org Admin: "Run the organisation"
- Until setup is complete: the **setup checklist** (profile → facilities → people → assignments → sources → first data).
- Afterwards: **period progress** across all facilities, a **needs action** list (pending/expired invitations,
  unassigned Engineers, uncovered categories, plan limits near or at 100%, open upgrade requests), and a
  headline emissions summary.
- Primary actions: Add facility · Add person · Enter data · Close period.

### CXO: "The footprint at a glance"
- Total tCO₂e for the period and year to date, Scope 1 / Scope 2 split, trend line, biggest facilities and categories.
- **Data confidence**: completeness %, sources missing, last updated. A number with low completeness must say so.
- Latest report snapshots with Download. Read-only everywhere, with no greyed-out buttons in sight.

### Platform Admin: "Customers"
- Organisations table: status (Awaiting plan, Active, Suspended, Expired), plan tier, usage meters against limits, end date.
- Queues: organisations awaiting a plan, open upgrade requests, invitations not yet accepted, plans ending in 30 days.
- Never shows organisation data, by design.

## 6. Key journeys reimagined (Proposed)

### J1 · Onboard a new organisation (Platform Admin → Org Admin)
1. Platform Admin: **New customer** → plan tier and dates (pre-filled from the tier, every limit editable) → first Org Admin's name and email → Send invitation.
2. Org Admin gets an email → **Accept** → set password → lands in a short first-run flow: "Create your organisation" (name, country, industry).
3. Org Admin sees the organisation in **Awaiting plan** with a friendly explanation: "SA-NEST is activating your plan. Meanwhile, complete your profile." Profile is the only editable thing.
4. Plan applied → notification "Your organisation is active" → the setup checklist unlocks.

Idea: if the Platform Admin set the plan terms when inviting, the plan could apply automatically when the organisation is created. **Needs PO** (the requirements have a separate "apply plan" step).

### J2 · Set up a facility (Org Admin)
1. **Add facility**: name, type (Hotel, Hospital, Office, Warehouse…), city, optional zones. The plan meter shows "3 of 5 facilities".
2. **Suggested sources by facility type**: a hotel suggests Grid electricity, District cooling, Generator diesel, Kitchen LPG, Chiller refrigerant. Tick to add, rename, link a meter.
3. **Assess every category**: each Scope 1 and 2 category is either covered by a source or marked *Not applicable* with a reason ("No refrigerant equipment on site"). The facility shows "8 of 8 categories assessed".
4. **Assign people**: pick Managers and Engineers here, or invite new ones inline.

### J3 · Add people (Org Admin)
One **Add person** flow that adapts to the role:
- Email + name → role (with each role's seat usage shown, e.g. "Managers 2 of 2, at limit") → for Managers: facilities → for Engineers: facilities and **one** reporting Manager.
- **Bulk invite** (paste emails or upload a CSV) as an Option for larger organisations.
- Pending invitations show "Expires in 5 days", **Resend**, and **Cancel** (frees the seat).

### J4 · Monthly submission (Engineer), the most important flow
1. Opens the app (or the reminder email) → home shows the checklist for the current period.
2. For each source: type the quantity (unit is fixed and shown), optionally attach evidence (photo of a meter, invoice PDF), Save. The row turns Submitted and shows the calculated tCO₂e.
3. Or **Import spreadsheet**: download the pre-filled template for *their* sources → upload → see valid and invalid rows with plain-language fixes → import the valid rows.
4. Sanity hints before saving: "This is 3× last month. Double-check the unit?" Never blocking.
5. Mistake later? **Edit** → new value + reason → new version. The old one stays in history.

### J5 · Track progress (Manager)
Facility board → spot the gap → open the facility → see which sources are missing and which Engineer is
responsible → **Remind** (sends a nudge). **Needs PO**: reminders and comments aren't in the requirements;
they give Managers a real job without adding a review step.

### J6 · Close the month (Org Admin)
**Close November** opens a readiness check: sources still missing (by facility), categories not assessed,
unusual values. The Org Admin can close anyway (with a note) or chase the gaps. Closing saves a report snapshot
automatically and locks the period. **Reopen** needs a reason and is logged.

### J7 · Review the footprint (CXO)
Home → click any number → breakdown (scope → category → facility → source) → record with evidence and history.
**Download report** (PDF / CSV) for the organisation or one facility.

### J8 · Reach a plan limit (Org Admin → Platform Admin)
The **Add** button already shows the limit ("Facilities 5 of 5"). Clicking it explains the limit and offers
**Request more** (what they need and why) → the Platform Admin sees it in their queue → approves → the Org Admin is notified and the action unlocks.

### J9 · Remove someone (Org Admin)
**Deactivate** → for a Manager, a required "Who takes over their direct reports?" step → a confirmation stating
the seat is freed and history stays. Reactivate from the person's page (choosing a new Manager for an Engineer if needed).

## 7. Concepts to compare

| # | Question | Options | Leaning |
| --- | --- | --- | --- |
| C1 | How is data entered? | (a) Checklist with inline entry per source · (b) spreadsheet-style grid (sources × months) · (c) one form per record | **(a)** for Engineers; (b) as a power view for Org Admins |
| C2 | Where does the period live? | (a) Global selector in the top bar · (b) filters on each page | **(a)** |
| C3 | Is navigation organised by facility or by data type? | (a) Facility pages own their data · (b) module pages filtered by facility | **(a)**, with cross-facility views in Data and Emissions |
| C4 | How do Org Admins with several organisations move between them? | (a) Switcher only · (b) Switcher + Portfolio overview | **(b)** if consultants are a real segment. **Needs PO** |
| C5 | How are people shown? | (a) Table · (b) Structure view (Managers → Engineers → facilities) | Both: table by default, structure as a toggle |
| C6 | How do Managers act without a review step? | (a) View only · (b) Remind · (c) Flag + comment on a record | **(b)** now, (c) later. **Needs PO** |
| C7 | Where does setup live? | (a) A wizard · (b) A checklist that links into the real pages | **(b)**: people learn the real app while setting up |
| C8 | Do Engineers use phones on site? | Responsive web · native app later | Design the Engineer flow mobile-first |

## 8. AI, later (the landing page promises it)
Ideas to keep space for in the layout, not to build in V1:
- Read an invoice or meter photo and pre-fill the quantity (human confirms).
- Map messy spreadsheets to sources during import.
- Explain a number in plain language ("Scope 2 rose 12% because Lusail Hotel's electricity…").
- Flag anomalies and gaps before period close.
- Draft report sections from approved data.

## 9. States we must design (not just the happy path)

| Area | States |
| --- | --- |
| Organisation | Awaiting plan · Active · Suspended · Expired (read-only) · No facilities yet |
| Plan | Under limit · Near limit (≥80%) · At limit · Upgrade requested · Limit lowered below usage |
| Person | Invited · Invite expired · Active · Deactivated · Engineer unassigned · Engineer without an active Manager |
| Facility | New (no sources) · Categories not assessed · Archived |
| Period | Open · Partially submitted · Complete · Closed · Reopened |
| Record | Missing · Submitted · Revised (has versions) · Not applicable · Entered by a now-deactivated person |
| Import | Validating · All valid · Some invalid (fixable) · Wrong template |
| Role | Read-only for CXO / Manager, with nothing that looks clickable but isn't |
| System | Loading (skeletons) · Empty · Error · Offline |

## 10. Next steps

1. Review this document. Agree on the principles (§2), the IA (§4) and the C1–C8 leanings.
2. Take the **Needs PO** items to the product owner (abdul).
3. Low-fidelity wireframes: the five role homes, the facility page, the Engineer submission flow (desktop + mobile), the Add person flow, period close.
4. Click through the 10-step demo story from the requirements on those wireframes.
5. Then design system setup (Arc + SA Nest tokens) and high-fidelity screens. See DESIGN.md.
