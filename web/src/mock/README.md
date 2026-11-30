# Mock data

Everything the prototype shows comes from this folder. **No screen hard-codes data**: screens import from `@/mock`.
Values are invented for the demo (including emission factors) and are not real results.

| File | What it holds | Used by |
| --- | --- | --- |
| `users.ts` | Demo accounts, one per role (plus a second Engineer with one facility), `DEMO_PASSWORD` | Sign-in screen, session |
| `organisations.ts` | Organisations, the Platform Admin's customer list, queue and plan tiers | Navigation, Platform Admin Home |
| `facilities.ts` | Facilities (with location, type and floor area), missing sources for the Manager, the Manager's team | Every role's screens |
| `emissions.ts` | Today, the period selector list, due date, saved report snapshots, the month close/reopen ledger. (Emission figures are calculated: `src/lib/analytics.ts`) | Homes, Reports |
| `people.ts` | Everyone in Qatar Hotel Group with role, facilities, who Engineers report to, status | Settings › People; facility people are worked out from it |
| `home.ts` | Banner text per role, the Org Admin's "Needs action" list | Home banners |
| `asset-kinds.ts` | Kinds of vehicle, equipment and meter people pick by picture, fuel and refrigerant lists, meter suppliers | New-asset form |
| `activity-types.ts` | What can be reported for Scope 1 and 2: category, plain wording, evidence hint, picture, units (vehicles: litres **or** km), which register it uses, whether it can be estimated | Add and Import flows |
| `assets.ts` | The registers: vehicles, equipment and meters per facility, with what each one uses. The **fleet sits at Organisation-wide** (`facilityId: "org"`). Categories marked not applicable, with the reason | Add flow, Scope views, facility page |
| `records.ts` | Activity records **Jan 2025 – Nov 2026**, every version kept (Sep–Nov hand-written: one corrected, one estimated; earlier months generated with Qatar seasonality). The 23 reporting months (November open) | Scope views, history, totals |
| `factors.ts` | Emission factors (kgCO₂e per unit) with `findFactor()`, and electricity averages per facility type with `estimateElectricity()`. **Invented values** | Live calculation, estimates |
| `index.ts` | Re-exports everything | Import from `@/mock` |

## Connecting a real backend

1. Keep the shapes in `src/types/domain.ts`. They follow the glossary in `PRODUCT.md`.
2. Replace each export with a data call returning the same type (for example a server function or a fetch).
3. Role rules (which tabs and navigation each role gets) are not data: they live in `src/lib/roles.ts`.
4. What people change this session lives in two in-memory stores; replace them with real reads and writes:
   - `src/lib/records.ts`: `useRecords()`, `saveRecord()` (adds a version; refuses closed months and changes without a reason).
   - `src/lib/assets.ts`: `useAssets()`, `addAsset()` (Org Admin only, rejects a duplicate plate or ID; clears a
     not-applicable mark for what it uses), `archiveAsset()` (stops asking for data, records kept),
     `useNotApplicable()` and `markNotApplicable()` (reason required).
   `src/lib/sources.ts` works out what each facility needs each month (`useSources`, `tasksOf`, `progressOf`) from them.
   Permissions are `can(user, action, facilityId)` in `src/lib/roles.ts`.
5. Other stores: `periods.ts` (close / reopen months, with the ledger), `reports.ts` (saved snapshots, figures frozen),
   `people.ts` (people, facilities, plan limits, upgrade requests), `customers.ts` (SA-NEST console). Every emissions
   figure is calculated by `analytics.ts` from the records; replace it with server-side aggregates of the same shape.
6. The data model for Scope 1 and 2: **Asset** (vehicle, equipment, meter) → what it `uses` (activity types) →
   **ActivityRecord** per month with `versions[]` (oldest first, last is current; `basis` is actual or estimated).
   Missing = no record. Factors are matched on activity type + unit + fuel / refrigerant / vehicle kind.

## Demo accounts

All passwords: `demo1234`.

| Role | Account |
| --- | --- |
| Platform Admin | sara@sa-nest.demo |
| Org Admin | omar@qhg.demo |
| CXO | layla@qhg.demo |
| Manager | ahmed@qhg.demo |
| Engineer (two facilities) | yusuf@qhg.demo |
| Engineer (one facility) | priya@qhg.demo |

- `organisations.ts`: the organisations the Org Admin runs (Qatar Hotel Group, Gulf Healthcare Group) and `accountLimits` (10 organisations, 10 facilities each). Every facility has an `orgId`; Gulf Healthcare Group's two facilities have their own assets and records.
- Scope 3 (prototype): `activity-types.ts` (water, purchases, waste, travel), `factors.ts` (matched on `supplierKind` too), `asset-kinds.ts` (supplier kinds), and water meters, suppliers and waste contracts in `assets.ts` with records in `records.ts`. Saved reports in `emissions.ts` include `scope3`.
- `frameworks.ts`: the reporting standards for Generate report and what each item is filled from (`key`), left to the organisation (`input`) or not tracked (`na`).
