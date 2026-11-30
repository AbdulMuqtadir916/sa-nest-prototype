# SA Nest application

SA Nest is a carbon accounting and sustainability reporting platform for organisations in Qatar and the GCC.
This repository is the **main application**. The marketing site is a separate repo in `../sa-nest-landing/`.

We are **rebuilding the app from scratch**. The existing code here is a throwaway prototype, kept only as a
reference for the business rules. Don't build on it, copy its UI, or iterate on its design.

## Read first

| File | What's in it |
| --- | --- |
| [PRODUCT.md](PRODUCT.md) | What we build: users, roles, permission matrix, business rules, workflows, glossary, open questions. **Source of truth.** |
| [IDEATION.md](IDEATION.md) | Current phase: principles, information architecture, role homes, reimagined journeys, concepts still being compared |
| [DESIGN.md](DESIGN.md) | How it looks: Arc UI library, brand tokens, layout, component choices, patterns, accessibility |
| [HANDOFF.md](HANDOFF.md) | Hand-off notes from the old prototype, including decisions confirmed on 27 Nov 2026 |
| `original/` | The V1 requirements document (PDF) and the very first prototype |

## People

- **Abdul Kabeer** (`kabeer-design-lab`): designer and owner of the app's UX, UI, design system and core feature design.
- **abdul** (`AbdulMuqtadir916`): product owner. Changes to the business rules in PRODUCT.md §4–5 need their agreement.

## Current phase: ideation

We're shaping the information architecture and flows before any code. When asked to help:
- Start from the user's goal and role (PRODUCT.md §3), not from the data model.
- Check ideas against the principles in IDEATION.md §2 and the rules in PRODUCT.md §4–5.
- Record decisions: move agreed items from IDEATION.md into PRODUCT.md or DESIGN.md, and mark anything that changes a rule as **Needs PO**.

## The app (`web/`)

The from-scratch build lives in `web/`: every role's tabs are built (Home, Facilities, Emissions, Reports, Settings, Engineer Data collection / Overview / History, SA-NEST console), on mock data. Run it with the `app` entry in
`../.claude/launch.json` (port 3100), or `pnpm --dir web dev --port 3100`. Check with `pnpm --dir web exec tsc --noEmit`
and `pnpm --dir web exec eslint src`. Arc components are in `web/src/components/arc/` (edits marked `SA Nest edit`),
SA Nest components in `web/src/components/sa-nest/` (role screens in `homes/`), the theme in `web/src/app/globals.css`.
- **All data is mock data in `web/src/mock/`** (see its README), typed by `web/src/types/domain.ts`. Screens never
  hard-code data: they import from `@/mock`. A developer replaces those exports with API calls, keeping the types.
- **Role rules** (tabs, navigation per role) and **permissions** (`can(user, action, facilityId)`) are in `web/src/lib/roles.ts`;
  screens never check role names for permissions. The mock session is `web/src/lib/session.tsx`.
- **Stores (in memory, `web/src/lib/`):** assets, records (versions), months (`periods.ts`: close / reopen), reports,
  people and facilities (`people.ts`: invite, assign, plan limits, upgrade requests), organisations (`organisations.ts`: the Org Admin's organisations, add one, and which one is shown, `useOrgScope` / `useScopedFacilities`), customers (`customers.ts`, console).
  Every emissions number comes from `analytics.ts` (`useEmissions`), so Home, Facilities, Emissions and Reports agree.
- **Scope 1, 2 and 3 data** (Scope 3: water, purchases, waste, business travel; suppliers and contracts register): assets (`lib/assets.ts`) + records with versions (`lib/records.ts`) → sources and tasks
  (`lib/sources.ts`). Plan and status: `specs/persefoni-scope-1-2-benchmark.md` (all phases done).
- **Design system:** tokens in `web/src/design-system/tokens.css`, components from `@/components/ui` only (never import
  `components/arc/...` in screens), live reference at `/design-system`. Rules in DESIGN.md §14.
- Sign in at `/login`: one-click demo roles (all passwords `demo1234`). "Switch role" in the account menu goes back there.
`explorations/` holds plain-HTML design explorations, not app code.

## Build stack

- React 19 + TypeScript + Next.js (App Router), `@/*` path alias. Arc requires React 19 and TypeScript.
- **Arc** ([uiarc.dev](https://uiarc.dev/)) for components: copied into `components/arc/` with the shadcn CLI,
  themed through CSS variables. See DESIGN.md §2–3.
- Motion and Lucide (Arc's dependencies). CSS modules + CSS variables; no Tailwind needed.
- Mock data in the browser first; backend, real sign-in and email later.
- Before writing Next.js code, read the guide in `node_modules/next/dist/docs/` for the installed version, since APIs change between versions.

## Rules to keep in any design or code

- Five roles, one per person: Platform Admin, Org Admin, CXO, Manager, Engineer. Only the Org Admin creates users and facilities.
- Only Engineers add or edit data (at their own facilities). Everyone else views it. **Needs PO** (30 Nov 2026)
- Each Engineer reports to exactly one Manager. Each organisation keeps at least one active Org Admin.
- The Platform Admin never sees organisation data. No role sees activity of roles above it.
- No review step in V1: data counts when saved; every version is kept with a reason.
- Missing is not zero. Plan limits block adding and never delete.
- Never claim certification, endorsement or guaranteed compliance with a standard.

## The old prototype (reference only)

Plain HTML/JS in `index.html`, `js/` and `css/`. To see how a rule behaves, open `index.html` (every demo
password is `demo1234`) or read `js/core/` (rules) and `js/data/` (mock data). The permission matrix is in
`js/core/permissions.js`.
