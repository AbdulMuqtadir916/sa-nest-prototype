# Persefoni: Scope 1 and 2 flow (benchmark) and what SA Nest should do

Reviewed 28 Nov 2026 in the design owner's Persefoni Pro account (organisation "trunkq", reporting year 2025).
Read-only: forms were opened and closed, nothing was saved.

## 1. How Persefoni structures it

### Navigation (Measure)
```
My Organization      Locations (1) · Vehicles (1) · Equipment (2)      ← registers, set up first
Scope 1              Vehicle Usage (Distance) 1/1 · Refrigerant Consumption 0/1 · Industrial Gas Consumption 1/1
Scope 2              Electricity Usage 1/1
Scope 3 · Footprint Analytics
```
- Every page ends with **"Continue to …"**: Locations → Vehicles → Equipment → Vehicle Usage → Refrigerant → Industrial Gas → Electricity → My Footprint. A linear wizard you can also jump around in.
- The Scope 1/2 menu only lists activity types that registered items need. The counter (0/1) is items with data / items that need data.
- Data is **one figure per item per reporting year** (not monthly).

### The registers (set up before any data)
| Register | Form fields | What it drives |
| --- | --- | --- |
| **Location** | Name · address search (autofill) → country, state, zip · utilities besides electricity: natural gas, heat & steam, purchased cooling (tick boxes) · gross area + unit · primary use (dropdown) · tags | Every location gets an Electricity task; each ticked utility adds a task (gas → Scope 1, heat/steam/cooling → Scope 2) |
| **Vehicle** (combustion only) | Name/ID · VIN autofill (recommended) · year, make, model (dropdowns) · usage data type: distance or fuel · vehicle type: car, truck, motorbike, van (averages) · location (dropdown of locations, recommended) · tags | One task under Vehicle Usage (Distance) or (Fuel). EVs are added as a location's charging station instead |
| **Equipment** | Name/ID · uses fuel / refrigerants / industrial gases (tick boxes) · location (dropdown) · tags. Electricity is tracked per location, not per equipment | One task per ticked use (Stationary fuel, Refrigerant, Industrial gas) |

Equipment and vehicles are shown as **illustrated cards** (an AC unit, a fire extinguisher, a forklift), locations with a map thumbnail.

### Each activity page (Scope 1 or 2)
- Heading: "You have **1** piece of equipment that requires data."
- Two columns: **Needs data added** (cards with *Add data*) and **Done** (green tick, tCO₂e, *Edit data*).
- Under Needs data: "Have more vehicles? … you will need to add another vehicle → **Add additional vehicles**", which **leaves the flow** for the register.
- Entry form (modal): the item's card on top, then the questions for that activity:
  - Refrigerant: which refrigerant (dropdown) · how much in 2025 (number + unit dropdown)
  - Electricity: **use estimates** (from floor area and use; warned "less accurate, less likely to pass audits") or **my own data** · how much in 2025 (number + unit) · *Delete usage data*
- Editing overwrites the yearly value. No version history, reason or evidence on the form.

## 2. What works, what doesn't

| Works well | Gets in the way |
| --- | --- |
| Registers turn into a to-do list ("1 needs data · 0 done") | You must leave the data flow to add a missing vehicle or equipment, then find your way back |
| Asking what an item *uses* (tick boxes) decides which Scope 1/2 tasks exist | Setup and data are separate sections, so new users don't know where to start |
| Picture cards make items recognisable | One yearly figure: no months, no partial year, no history |
| Location dropdown links vehicles and equipment to a place | Edits overwrite: no reason, no versions, no evidence (weak for audit) |
| Estimate fallback for electricity | Unit is a free dropdown, so unit mistakes are easy |

## 3. Proposal for SA Nest: assets inside the Scope 1 and 2 flow

Your rule: **adding a location, vehicle or equipment happens inside the Scope 1/2 flow, by selection and dropdown. Anything already added is saved and offered again; anything new can be added on the spot.**

### Add Scope 1 data (full-view modal), revised steps
1. **Facility**: dropdown/cards of facilities you can add data for (name, location, progress). The current facility is pre-selected.
   *New facility*: Org Admin only (PRODUCT.md rule). Others see "Ask your Org Admin to add a facility".
2. **What are you reporting?** Activity types with pictures:
   Scope 1: Fuel in equipment (generator, boiler) · Vehicle fuel or distance · Refrigerant top-up · LPG / natural gas.
   Scope 2: Grid electricity · District cooling · Heat and steam.
3. **Which one?** A dropdown of **already-registered assets** at this facility for that activity, each with its picture, ID and last value
   ("Truck 01 · Heavy goods vehicle · last: 1,240 km in October"). At the bottom: **+ Add a new vehicle / equipment / meter**.
   - Choosing *Add new* opens a short inline form in the same step (no leaving the modal):
     - Vehicle: name or plate · type (picture radio: car, van, truck, bus, motorbike, forklift) · fuel (petrol, diesel, CNG) · data you have (fuel or distance)
     - Equipment: name/ID · type (picture radio: generator, boiler, chiller/AC, fridge) · uses fuel / refrigerant (tick boxes) · fuel or refrigerant type
     - Meter (Scope 2): meter number · supplier (e.g. Kahramaa, Qatar Cool)
   - The new asset is **saved to the facility's register** with the data and appears in the dropdown from then on.
4. **How much** (as built): the month, amount with a **unit fixed by the asset**, last month beside it, live tCO₂e, evidence, note, reason when editing, *Save and next*.
5. **Saved**: summary and next missing item.

### Where the history lives
- **Scope view** (built): "Still to add" + "Data already added" (every record, month, who, evidence, versions).
- **Assets** become a tab on the facility page (*Sources & assets*) and a filter in the records table, so "everything for Truck 01" is one click.
- Registers are never a separate setup chore: they fill up as people report.

### What SA Nest keeps that Persefoni lacks
Monthly periods · versions with a reason · evidence per record · "Nothing used" vs missing · fixed units · role-based access.

### Worth borrowing
- The **"needs data / done"** count per activity (we have it per facility; add it per asset type).
- **Estimates** for electricity when there's no bill yet (clearly flagged as estimated, replaceable later). *Needs PO*.
- **Tick what it uses** when adding equipment or a facility, so the right Scope 1/2 tasks appear automatically.

## 4. Decisions (design owner, 28 Nov 2026; recorded in PRODUCT.md as **Needs PO**)

| Question | Decision |
| --- | --- |
| Who adds vehicles, equipment and meters? | **Org Admin only.** Engineers pick existing assets; otherwise "Ask your Org Admin to add it". |
| Vehicles: fuel (litres) or distance (km)? | **Both.** Fuel is preferred; distance uses the vehicle type's average factor. |
| Electricity estimates when a bill is missing? | **Yes.** Floor area × facility-type average, labelled Estimated, counts as submitted; "Replace with actual" saves a new version. |
| Vehicles per facility or organisation-wide? | **Organisation-wide fleet.** Org Admin enters, CXO read-only, Managers and Engineers don't see it. |

Implementation plan: 9 phases (all 9 built, 28 Nov 2026) (0 rules · 1 data model and mock · 2 stores and permissions · 3 components · 4 Add flow v2 · 5 Scope view v2 · 6 facility page and Organisation-wide · 7 Import v2 · 8 states, checks, docs).
