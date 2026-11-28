# Adding Scope 1 and Scope 2 data

Status: **Built, v2** in `web/` (28 Nov 2026): assets inside the flow (Phase 4 of the plan in `specs/persefoni-scope-1-2-benchmark.md`).
Code: `web/src/components/sa-nest/add-data/`.
Supersedes the drawer in `specs/facility-page.md` §3: Add is now a full-view modal, opened from a scope view.

## What goes where (the rule users get wrong)

| Scope | What it is | V1 sources | Picture (NVIDIA SimReady, CC BY 4.0) |
| --- | --- | --- | --- |
| **Scope 1** · Fuel and refrigerants you use directly | Fuel burned on site **or in your own vehicles and equipment**, and refrigerant added to cooling equipment | Generator diesel · Vehicles and fleet fuel · LPG and natural gas · Refrigerant top-ups | steel drum · car body · gas stove · refrigerator |
| **Scope 2** · Energy you buy | Electricity, cooling, heat or steam bought from a supplier | Grid electricity · District cooling · Purchased heat and steam | wall socket · HVAC duct unit · heater |

Vehicles and equipment that burn fuel are Scope 1, not Scope 2. An electric vehicle's charging shows up in Scope 2 through the electricity bill.

## Data collection screen (Engineer's default tab; the facility page will reuse it)

1. **Facility card**: name, type, location (address, city, country), floor area, month and due date, Managers and Engineers, progress (submitted of expected, hatched for missing), tCO₂e so far.
2. **Scope switch**: Scope 1 · Scope 2, each with "N missing" or "Complete".
3. **Scope view** (v2, Phase 5):
   - Header: scope in plain words, **Import** and **Add Scope N data** (only for people who can add: Engineers at their facilities, Org Admins; never in a closed month).
   - **{Month}** with a per-activity summary ("Fuel in equipment 1 of 1 · LPG 0 of 1"), then two columns, **Needs data** and **Done**, with counts.
     Needs data shows last month as a guide (never 0) and **Add**; Done shows the amount and tCO₂e, Estimated / Revised badges and **Edit**.
     Read-only roles see the same columns without buttons. Not-applicable categories are listed underneath with their reason.
   - **Data already added**: every record, newest month first, with an **Asset** filter ("everything for Truck 01").
     Columns: asset (picture, name, ID), month, amount (in the unit it was entered), tCO₂e, entered by and when, evidence, status
     (Submitted or Closed, Estimated, Revised) and **History** (plus **Edit** in the open month).
   - **History drawer** (record): current value and calculation, entered by, last changed, evidence, number of versions, and a
     timeline of every version (who, what, when, why, evidence, note). Edit adds a version; a closed month says only an Org Admin can reopen it.

## Add (full-view modal)

| Part | Content |
| --- | --- |
| Header | "Add Scope N data" · facility, location, month |
| Left column | Facility panel (name, type, location, area, month and due date, people, progress) · 4 steps · the scope in plain words. On phones only the facility card stays. |
| Step 1 · Facility | Skipped when known. Otherwise facility cards with type, location and progress. Org Admins also get **Organisation-wide** (the fleet). |
| Step 2 · What | Activity types by picture: Fuel in equipment · Vehicle fuel or distance · LPG or natural gas · Refrigerant top-up · Grid electricity · District cooling · Heat and steam. Each shows "N of M added" and its assets. Order: to add, all in, **not set up yet** (Org Admin only, calm dashed card, "Set up"), not applicable (muted, with reason). |
| Step 3 · Which one | **AssetPicker**: the register's assets for that activity, with picture, name, plate / ID / meter number and last value; the first missing one is preselected. Org Admins: "+ Add a new vehicle / equipment / meter" in the list and as a link under it. Others: "Not listed? Ask your Org Admin to add it." **Skipped** when there's one asset and the person can't add more. |
| New asset (inline) | Org Admin only, same step, never another page. Vehicle: kind by picture (car, van, truck, bus, motorbike, forklift) · name · plate · fuel · usually reported in litres or km. Equipment: kind by picture (generator, boiler · cooker · chiller, AC unit, fridge, depending on the activity) · name · ID · fuel or refrigerant. Meter: name · meter number · supplier. A duplicate plate or ID is refused ("pick it from the list"). Saved to the register, then straight to How much. |
| Step 4 · How much | Large amount field with the asset's unit · last month and % change (only when the units match) · **vehicles: Litres / Kilometres switch** (km uses the average for the vehicle kind and fuel) · **electricity: "I have the bill" or "Estimate for now"** (floor area × facility-type average, labelled Estimated, no evidence, warning about audit; disabled without a floor area) · "Nothing used this month" · warning above 2× or below 0.4× last month (never blocks) · live tCO₂e with formula and factor set · evidence (file names are saved with the version) · note · when editing, a required reason; replacing an estimate suggests "Actual bill received". Actions: Back · Save · **Save and next**. |
| Step 5 · Saved | What was saved (and Estimated if so), its tCO₂e, the facility's progress, **Next: {missing source}**, Add something else, Done. |

Every save is a version in `lib/records.ts`: the old value, who, when, the reason and the evidence stay in the history.

## Import (full-view modal, v2 · Phase 7)

1. **Template**: one row per asset at this facility for the scope. CSV columns: `activity, asset_id, asset, plate_or_id,
   unit, allowed_units, month (YYYY-MM), quantity, evidence`. Vehicles allow `L or km`. Org Admins are told they can add
   rows for new assets (activity, name, plate or ID).
2. **Upload**: CSV or Excel (the prototype offers a sample file).
3. **Review**: rows are matched to the register by plate / ID (or name), per facility. Each row is:
   - **Ready**: amount, unit and tCO₂e.
   - **Skipped**: already submitted this month; edit it instead, so the change has a reason.
   - **Problem**: in plain words, e.g. `"gal" isn't accepted for Backup generator. Use L.`
   - **New asset** (Org Admin): not in the register yet; **Add as new asset** opens the inline form pre-filled with the
     row's name and ID. Once added, the row turns Ready.
   - **Not in register** (everyone else): "Ask your Org Admin to add it, then import again."
   Only Ready rows import. Each saved version notes the file and row.
4. **Imported**: what was saved, its tCO₂e and the new progress.

## States

| State | What people see |
| --- | --- |
| Nothing set up for a scope | Empty state: Org Admin gets **Set up Scope N** (opens Add at "What"); others are told to ask their Org Admin. No Add/Import or empty table. |
| Every category in a scope not applicable | "Nothing to report for Scope N here", with the reasons |
| Closed month (period selector) | "This month is closed" notice; no Add, Import or Edit; History still opens |
| Year to date selected | Shows the open month, with a note that totals are on Overview and Emissions |
| View-only role (CXO, Manager) | View-only notice on the facility page; same screens without buttons |
| Estimated value | Estimated badge on cards, rows, the record and totals; "Replace the estimate with the bill" when editing |
| Archived asset | Stops asking for data; its records stay, marked "Archived" |

## Entry points

| Who | Where |
| --- | --- |
| Engineer | Data collection tab → scope view → Add / Import / a missing chip / Edit. Picks existing assets only. |
| Org Admin | Home → **Add data** (starts at Facility, including Organisation-wide). Can add assets inline. The facility page (Phase 6) will host the same Data collection screen. |
| Manager, CXO | See the same screens without Add, Import or Edit |

## Data (mock)

- Activity types, pictures, units and evidence hints: `web/src/mock/activity-types.ts`
- Facilities: `web/src/mock/facilities.ts` · asset registers and N/A reasons: `web/src/mock/assets.ts`
- Records with versions: `web/src/mock/records.ts` · factors and estimates: `web/src/mock/factors.ts`
- What people save this session: `web/src/lib/records.ts` and `web/src/lib/assets.ts` (in memory; a refresh resets it).
  A change is a new version with a reason; closed months refuse saves. Sources and progress: `web/src/lib/sources.ts`
- Image credits: `web/public/images/sources/CREDITS.md`

## Open questions

| Question | Owner |
| --- | --- |
| Several entries per source per month (several fuel deliveries)? | Design + PO |
| Equipment that uses more than one thing (a boiler on gas and diesel): tick boxes in the new-asset form? Prototype: one use per asset | Design |
| Archive or edit an asset (rename, wrong plate) | Design, Phase 6 (Assets tab) |
| Should an Org Admin's entry need a reason when entering on an Engineer's behalf? | PO |
| Real file parsing and column mapping for imports | Backend |
| Emission factor sets and versions shown in the calculation | PO |
