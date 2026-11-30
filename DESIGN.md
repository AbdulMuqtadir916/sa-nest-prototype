# DESIGN.md — SA Nest application design system

How the new SA Nest app looks and behaves, built on the **Arc** UI library ([uiarc.dev](https://uiarc.dev/)).
What we build is in [PRODUCT.md](PRODUCT.md); open design ideas are in [IDEATION.md](IDEATION.md).

> Status: **Design system v1 built** (28 Nov 2026). Live reference at `/design-system` in the app (`web/`).
> Tokens: `web/src/design-system/tokens.css`. Components: `import { … } from "@/components/ui"`.
> The old prototype's styling (`css/`) is not used.
> Items marked **Decide** need a call from the design owner before the build starts.

---

## 1. Design intent

The app inherits the brand personality of the landing page (`../sa-nest-landing/docs/design.md`):
**precise, calm, trustworthy, intelligent, premium, sustainable without clichés.**

For an everyday work tool that means:
- **Clarity over decoration.** Data-dense where it helps (tables, inventories), spacious where people decide (homes, setup).
- **Numbers are the hero.** Large, tabular, always with a unit and a period. Confidence (completeness) is shown next to totals.
- **Quiet colour.** Neutral surfaces, one brand accent (purple), green reserved for meaning (complete, success), never decoration.
- **Quiet motion.** Motion explains change (a row becoming Submitted, a number updating). No playful effects.
- **The same product as the website.** Someone clicking "Sign in" on the landing page should feel at home.

## 2. The Arc library

### What it is
Arc is a React component library you **copy into the project as source** (like shadcn/ui). Each item is plain TSX
and CSS modules, owned and editable by us after installing. It uses CSS variables for theming, Motion for
animation and Lucide for icons. It doesn't need Tailwind.

- Requirements: React 19, TypeScript, the `@/*` path alias. Next.js or Vite.
- Licence: **122 components and 22 blocks/screens are free (MIT)**. Pro adds ~134 components, ~110 blocks and
  14 screens (paid: yearly, lifetime or team). Pro can be used in commercial products but the source can't be
  resold as a UI kit. (As read on 28 Nov 2026. Check uiarc.dev/pricing before buying.)
- Not documented: **right-to-left (RTL) support**, a Figma kit, which chart library is used. Verify before relying on them.

### Install (from the Arc docs)
```bash
pnpm create next-app@latest sa-nest-app
pnpm dlx shadcn@latest init
pnpm dlx shadcn@latest add @uiarc/arc-foundation
pnpm dlx shadcn@latest add @uiarc/button @uiarc/dialog
```
- `components.json` registry entry: `"@uiarc": "https://uiarc.dev/r/{name}.json"`
- Import once at the app root: `import "@/components/arc/foundation.css";`
- Components land in `components/arc/<name>/`.
- Next.js: wrap the app in `ArcProvider` (`@/components/arc/lib/arc-provider`) with `link={Link}` and `image={Image}`.
- Optional, lets Claude read Arc's docs directly: `claude mcp add --transport http arc https://uiarc.dev/api/mcp`

### How we use it
1. **Theme Arc, don't fight it.** Brand changes go through Arc's CSS variables (§3) in one `theme.css`, not by editing every component.
2. **Edit the copied source only when a token can't do it**, and note why at the top of the file.
3. **Compose SA Nest components from Arc pieces** in `components/sa-nest/` (e.g. `EmissionValue`, `CompletenessMeter`,
   `PeriodSelector`, `LimitGate`, `ReadOnlyBanner`), so product rules live in one place.
4. **Skip the showpiece components** (holo, liquid, gooey, cursor effects, playful loaders, mascots). They don't fit a trust-first data product.
   Arc's **Glass** components (Glass segmented, Glass tab bar, Glass card, Glass menu; Pro) are in, within the rules in §13.

### Arc in practice (Home screen rebuilt with Arc, 28 Nov 2026)
The app lives in `web/` (Next.js 16, React 19, TypeScript). Arc is installed through `web/components.json`; the SA Nest
theme is `web/src/app/globals.css` (Arc foundation first, then our tokens). Free tier only so far.

| Need | What we used | Notes |
| --- | --- | --- |
| Organisation switcher, period selector | Arc **Dropdown menu** | Trigger restyled only through tokens |
| Icon buttons | Arc **Button** (ghost, sm) | No container around them |
| Account menu | Arc **User menu** | Theme switch hidden (light only in V1) |
| Underlined tabs | Arc **Tabs** + SA Nest `variant="underline"` | Arc only ships a sliding pill; we added the variant, keeping its sliding animation |
| KPI cards | Arc **Metric card** + edits | Added `decimals`, `goodWhen="down"` (a rise in emissions shows amber, not green), `children` (bars) |
| Numbers with units | Arc **Animated counter** + edit | A suffix starting with a space (" tCO₂e") renders as a smaller, muted unit |
| Coverage bars | Arc **Progress** + edit | `--progress-fill`, `--radius-bar`, `data-remainder="hatch"` for missing data, screen-reader-only label |
| Count badge | Arc **Badge** | |
| Month/Year, Cards/Table | Arc **Segmented control** | |
| Panels with a header | **SA Nest `Panel`** | Arc's Card is a preview tile (footer action, quick look), not a dashboard panel |
| Stacked Scope 1 / Scope 2 chart | **SA Nest `StackedBarChart`** | Arc's Bar chart is single-series with no colour control |
| Dark navigation and banner | `.on-dark` token set | Arc only supports dark mode for the whole page, so dark roles are scoped to a class |
| Mobile bottom tab bar | SA Nest | Arc's Glass tab bar is Pro |

Every edit to Arc's copied source is marked `SA Nest edit` at the top of the file. Re-installing a component with
`--overwrite` would remove those edits.

## 3. Brand → Arc tokens

Arc's theme tokens and what we set them to. Values come from the landing page brand.

### Colour
| Arc token | SA Nest value | Use |
| --- | --- | --- |
| `--accent` | `#6542D4` (purple 600) | Primary buttons, links, focus, selected state |
| `--background` | `#FFFFFF` | Page |
| `--surface` | `#F6F7FB` | App background behind cards (crisp cool white; the earlier lavender-grey `#F3F2F8` read as dull) |
| `--surface-raised` | `#FFFFFF`, solid, with a `#E6E8EF` border, **no shadow** | Cards, dialogs |
| `--surface-muted` | `#F5F6F8` | Table headers, subtle fills |
| `--foreground` | `#0C1220` (ink) | Headings, key numbers |
| `--text-secondary` | `#171C26` → `#334155` | Body text |
| `--text-muted` | `#667085` | Labels, hints |
| `--border` / `--border-subtle` / `--border-strong` | `#E5E7EC` / `#EEF0F3` / `#D0D5DD` | Dividers, inputs |
| `--success` | `#087154` (green 700) | Complete, submitted, active |
| `--warning` | amber (to define, AA on white) | Near limit, missing data, expiring invitation |
| `--danger` | red (to define, AA on white) | Destructive, errors, at limit |

Full purple and green scales are in the landing page `design.md`. Accent for dark mode: purple 400 `#9B7CF8` (check contrast).

### Type
| Arc token | Arc default | SA Nest | Note |
| --- | --- | --- | --- |
| `--font-display` | Geist | **IBM Plex Sans** 500 | Same as the website |
| `--font-body` | Inter | **IBM Plex Sans** 400 | Plex Sans Arabic for Arabic |

App type scale (smaller than marketing): 12 · 13 · 14 (body) · 16 · 18 · 20 · 24 · 30 (page titles) · 36–48 (hero numbers only).
Sentence case everywhere. Numbers use tabular figures (`font-variant-numeric: tabular-nums`).

### Shape: one tight radius scale (revised 28 Nov 2026)
The design owner found the rounder scale "too much". Corners are now small and consistent, for a clean,
professional look. **Only avatars and status dots are round.** Nested corners stay concentric (inner = outer − padding).

| Token | Value | Used for |
| --- | --- | --- |
| `--r-bar` | 4px | Progress bars, chart bars |
| `--r-tag` | 6px | Tags, small badges, organisation mark |
| `--r-control` | 8px | Buttons, chips, icon buttons, inputs, selects, segmented controls, rows and tiles inside cards (tabs are underlined, no corners) |
| `--r-card` | 12px | Cards, KPI cards, the banner, the tabs and tools containers (8px control + 4px padding), drawers, dialogs, the mobile bottom bar |

Arc mapping: `--radius-control: 8px`, `--radius-panel: 12px`, `--radius-surface: 12px`. Pills are not used.
This is back in line with the landing page's "controls 8–10px, avoid huge radii" rule.

### Density (compact, decided 28 Nov 2026)
| Item | Value |
| --- | --- |
| Base text | 14px / 1.5 |
| Top navigation | 56px (52px mobile) |
| Banner | ~216px, greeting 30px (24px mobile) |
| Gaps between cards | 12px (8px mobile) |
| Card padding | 16px 18px (14px mobile) |
| Card titles | 15px / 500 |
| KPI value | 26px (21px mobile) |
| Buttons and tabs | 28–32px tall |
| Icon buttons | 32px (28px inside cards) |
| List rows | ~44px |

### Elevation (decided 28 Nov 2026)
Soft grey shadows under bordered cards looked muddy, so cards are **flat at rest**: one crisp 1px border, no shadow.

| Level | Style | Used for |
| --- | --- | --- |
| 0 · Flat | `1px solid #E6E8EF`, no shadow | All cards at rest: KPI, content, tables |
| 1 · Hover | Border `#D3D8E2` + `0 6px 16px -6px rgba(16,24,40,.10), 0 2px 4px -2px rgba(16,24,40,.05)` + 1px lift | Clickable cards only (KPI cards, facility cards) |
| 2 · Floating | Glass recipe (§13) or `0 12px 32px -8px rgba(16,24,40,.16)` | Menus, popovers, drawers, dialogs, sticky bars |

Never combine a visible border with a large blurred shadow at rest. Selected segmented controls use a 1px ring, not a shadow.

### Theme modes
- Light first. Dark mode is supported by Arc (`data-theme="dark"`, separately tuned values); keep tokens dark-ready but ship light in V1. **Decide.**
- Arc's `data-accent` presets aren't used; we set `--accent` directly.

## 4. Meaningful colour

Never use colour alone; always pair it with a label or icon.

| Meaning | Colour | Example |
| --- | --- | --- |
| Scope 1 | Purple 600 | Charts, scope tags |
| Scope 2 (location-based) | Green 500 `#16A578` | Charts, scope tags |
| Scope 2 (market-based) | Green 300, dashed | Alternative line |
| Scope 3 | Cyan `#48BBD6` | Value chain (prototype): charts, split bar, scope tag |
| Complete / submitted / active | Success | Badge, progress |
| Missing / near limit / expiring | Warning | Badge, meter |
| Not applicable | Neutral, muted | Badge with reason on hover |
| Closed / read-only | Neutral with a lock icon | Period, organisation state |
| At limit / error / destructive | Danger | Meter, buttons, alerts |

## 5. Layout

- **App shell:** top navigation + hero banner + sticky tabs (no sidebar). See §12 and IA.md §3–4.
- **Content width:** fluid up to ~1440px; forms and settings max ~720px; reading text max ~680px.
- **Page anatomy:** page header (title, one-line description, primary action at the end) → optional status banner → content.
- **Spacing:** 4px base (4, 8, 12, 16, 24, 32, 48, 64).
- **Density:** tables default to compact rows (~44px) with sticky headers; homes and setup use generous spacing.
- **Grid:** 12 columns, 24px gutters on desktop, 16px on mobile.
- Use logical CSS properties (`margin-inline-start`, not `margin-left`) so RTL works later.

## 6. Arc components for SA Nest

Free/Pro is as listed in the Arc docs sidebar on 28 Nov 2026. Confirm on each item's page.

| SA Nest need | Arc item | Tier |
| --- | --- | --- |
| App sidebar | Sidebar block | Pro |
| Page header, ⌘K search, notifications | Page header · Command palette · Notification center blocks | Free |
| Organisation switcher, user menu | User menu · Team switcher | Free · Pro |
| Sign in, accept invitation, set password | Login and sign up block · Password field · Password strength | Free variants exist |
| Setup checklist | Onboarding checklist | Free |
| Plan usage against limits | Usage meter | Free |
| Headline numbers | Metric card · Animated counter · Sparkline | Free |
| Emissions charts | Line chart · Bar chart · Donut chart · Treemap · Activity heatmap | Free |
| Drill-down and flows | KPI drilldown · Sankey flow | Pro |
| Records, people and organisation tables | Sortable data table · Filter toolbar · Pagination | Free |
| Grid-style data entry (power view) | Data grid | Pro |
| People structure, facility → zone trees | Tree table · Tree view | Free |
| Data entry | Number field · Select · Combobox · Multi-select · Date picker · Textarea | Free |
| Evidence and spreadsheet upload | File dropzone · File upload block | Free |
| Spreadsheet import steps | Import wizard block (or Stepper) | Pro (Stepper free) |
| Add person / add facility | Dialog · Drawer · Radio cards · Multi-step form | Free · Pro |
| Team, invitations, roles | Team members · Invite people · Roles and permissions blocks | Pro |
| Settings, organisation profile | Settings page block | Pro |
| Status, roles, scopes | Badge · Avatar · Avatar group | Free |
| Read-only, limits, closed period | Alert · Announcement bar · Tooltip | Free |
| Feedback | Toast · Toast stack · Undo toast | Free · Pro |
| Record history and activity | Timeline · Comment thread · Activity feed | Free · Pro |
| Empty states | Empty state · Empty states block | Free |
| Loading | Skeleton · Progress | Free |
| Tabs on facility pages, period views | Tabs · Segmented control | Free |

**Decide: Free only, or Pro?** About a third of the blocks we'd want are Pro (sidebar, team/invite/roles, settings,
import wizard, data grid). Free-only is possible: we'd build those from free components.

## 7. Patterns

- **Disabled with a reason.** A blocked action stays visible, shows why (tooltip or inline text) and offers the next step. Never fail after the click.
- **Plan limits at the point of action.** "Add facility · 5 of 5" with a Usage meter in the dialog and a **Request more** link.
- **Read-only states.** One banner per page for organisation state (Awaiting plan, Suspended, Expired) or a closed
  period, with the reason and who can change it. CXOs never see edit controls at all.
- **Numbers.** `1,234.5 tCO₂e`, units always shown, one decimal for tonnes, thousands separators. Incomplete totals carry a completeness marker ("based on 8 of 10 sources").
- **Missing ≠ zero.** Missing values show as "Missing", never "0" or "—".
- **Destructive actions** (deactivate, archive, close period) use a confirmation dialog that states the consequence.
  Reversible actions use an Undo toast instead.
- **Versions.** Edited records show "Revised" and open to a timeline of versions with reasons.
- **Empty states** explain what goes here, why it matters, and offer the first action.
- **Forms:** labels above fields, units inside number fields, inline validation on blur, errors in plain language.

## 8. Motion
- Use Arc's motion tokens (`lib/motion-tokens.ts`). Durations ~150–250ms for UI, up to ~500ms for chart entry.
- Allowed: state changes (row submitted), number updates, chart draw-in, dialog/drawer transitions, skeleton → content.
- Respect `prefers-reduced-motion` (Arc components include reduced-motion behaviour).

## 9. Accessibility (target WCAG 2.2 AA)
- Text contrast ≥ 4.5:1 (≥ 3:1 for large text and UI parts), including badges and chart labels.
- Everything works by keyboard; focus is always visible (purple ring, 2–3px).
- Charts have a table or text alternative.
- Touch targets ≥ 44px on mobile, especially in the Engineer flow.
- Check each Arc component's "Keyboard, accessibility, and motion" notes.

## 10. Arabic and RTL (later, plan for it now)
- Logical properties only; no hard-coded left/right.
- IBM Plex Sans Arabic as the Arabic font.
- Numbers and charts stay left-to-right inside an RTL layout.
- **Arc's RTL support is undocumented.** Test the core components with `dir="rtl"` early.

## 11. Don'ts
- No green-dominant theme; purple leads, green means something.
- No gradients or blobs in the app UI; glass only where §13 allows it.
- No glass behind body text, tables, forms or chart plot areas.
- No icon-in-a-coloured-circle on every card.
- No fake data presented as real, and no "certified" or "compliant" claims.
- No hidden critical actions in overflow menus when there's room to show them.

## 12. Visual direction: hero banner + sticky tabs (option B)

Chosen by the design owner on 28 Nov 2026, from a dashboard reference with a full-width image banner, a greeting,
tabs inside the banner, and soft white cards below.

### Anatomy (desktop): option B, decided 28 Nov 2026
| Layer | Height | Content |
| --- | --- | --- |
| **Top navigation** | 56px, sticky | Left: logo · thin divider · **organisation switcher** (mark + name + ▾; on mobile the mark and ▾ only). Right: glass group with search, notifications, settings ⚙ · avatar. **No tabs here.** |
| **Hero banner** | ~176px on Home and the facility Overview; shorter on work tabs | Dark navy (`#101628`) with the standard SA Nest image on the right (currently the Qatar infrastructure render, masked in from the left) · date · greeting, or the facility name with a switcher · one-line summary · period selector. **No status chips** (removed 28 Nov). |
| **Tabs** | ~46px | **Underlined tabs in their own row directly below the banner** (not inside it, not a segmented switch). Text-only, 14px, muted; active tab = ink, 500 weight, 2px purple underline sitting on the row's 1px hairline. 28px between tabs. Role-specific (IA.md §3). |
| **KPI cards** | ~112px | Directly below the tabs, on the canvas (solid white) |
| **Content** | — | Crisp cool-white canvas `#F6F7FB`, solid white cards with a light border (12px radius) |

Option A (tabs centred in the top navigation, KPI glass cards overlapping the banner) was built and set aside:
`explorations/glass-shell-a.html`. The trade-off accepted with B: the KPI cards no longer float over the image,
so glass now shows mainly on the top navigation's tools group and the frosted bars once scrolled.

### Scroll behaviour
1. The top navigation is sticky. It gets a frosted backing after ~8px of scroll.
2. The banner scrolls away with the page (no parallax). Its text drifts up ~12px and fades out over the last ~65% of the banner's height.
3. When the tabs reach the navigation they **lock under it** (`position: sticky; top: <nav height>`). At that
   moment the tab row becomes a full-width frosted bar (its own hairline hands over to the bar's), and a
   **compact context** fades in at its end: "Qatar Hotel Group · November 2026 ▾" (the period selector, now compact).
4. Scrolling back up reverses it. Transitions are ~200–300ms ease.
5. `prefers-reduced-motion`: no fades or slides; `prefers-reduced-transparency`: solid white instead of glass.
6. On mobile the tab row is hidden; the tabs are the bottom tab bar.
7. Reference build: `explorations/glass-shell-b.html`.

### The brand image
- One standard SA Nest image for every user and organisation (decided). Abstract and on-brand: layered, nest-like
  data forms in the purple-to-green family, **not** grass, leaves or globes (landing `design.md` anti-patterns).
- Text never sits on the busy part of the image: a dark scrim or a calm area behind the greeting keeps it ≥ 4.5:1.
- Later (V2 branding), this slot is where an organisation's own banner could go.

### Status in the banner
Status chips were tried and removed (28 Nov 2026): the banner carries only the greeting, a one-line summary
("November is 77% collected. Two facilities still need data.") and the period selector. Status detail lives in the
KPI cards and Needs action below.

### Cards below the banner
- Every number card states **value, unit, period and completeness** ("412.6 tCO₂e · November · 8 of 10 sources").
- Charts must carry data, not decoration: no textured bars, sparkle icons or invented metrics.
- Tables (records, facilities) sit in a full-width white card with a header row: title, filter, export.

### Mobile
- Compact app bar replaces top navigation and banner; the greeting becomes one line, and the brand image a thin strip or nothing.
- Tabs become a **bottom tab bar** (max 4, icon + label).
- The Add data drawer becomes a full-height bottom sheet with a numeric keypad and the camera for evidence.
- Details in IA.md §4.

## 13. Glass

Decided 28 Nov 2026: the UI uses a glass (frosted) effect and must feel clean and modern. Glass is a **layer
effect for things that float**, not a texture for everything.

### Where glass goes
| Element | Glass | Why |
| --- | --- | --- |
| Top navigation tools group, and the navigation and tab bars once scrolled | Yes, standard | Float over scrolling content |
| Period selector on the banner | Yes, light | Sits on the image |
| Drawers, dialogs, menus, popovers | Yes, **strong** | Float over content; must stay readable |
| Mobile bottom tab bar | Yes, **strong** | Persistent over busy content (charts); standard glass failed legibility in testing |
| Data cards, tables, forms, chart plot areas | **No**: solid white with a `#E6E8EF` border | Text and numbers must be crisp; glass over data is noise |

### Recipe
```css
--glass-bg: rgba(255,255,255,.55);          /* standard */
--glass-bg-strong: rgba(255,255,255,.78);   /* persistent bars, overlays */
--glass-border: rgba(255,255,255,.7);
--glass-blur: blur(22px) saturate(160%);
--glass-shadow: 0 1px 0 rgba(255,255,255,.8) inset, 0 10px 30px rgba(36,24,92,.08);
```
- **Glass needs something behind it.** Over a flat grey canvas it just looks white. It works over the brand image and over scrolling content, so the banner is what makes the effect visible.
- **Contrast is checked against the worst case behind it** (the darkest part of the image, a green chart bar). Text on glass ≥ 4.5:1.
- **Fallbacks:** `@supports not (backdrop-filter)` → strong background; `prefers-reduced-transparency: reduce` → solid white.
- **Performance:** at most ~3 blurred layers on screen at once; never blur large scrolling regions or every table row. Test on a mid-range Android phone.
- Dark mode (later): `rgba(18,20,34,.55)` with a `rgba(255,255,255,.08)` border.

### Hatching means "not there yet"
The reference's striped (hatched) fills are kept, with a meaning: **hatching = missing or incomplete data** (the
missing part of a coverage bar, an incomplete month). Never decorative.

## 14. Design system v1 (built)

The design system lives in the app and is documented live at **`/design-system`** (no sign-in), where every
example is the real component and every colour is read from the token file.

### Structure
| Layer | Where | What |
| --- | --- | --- |
| Tokens | `web/src/design-system/tokens.css` | 1 · palette (`--sn-purple-600` …), 2 · semantic (`--sn-scope-1`, `--sn-status-missing` …), 3 · Arc roles (`--accent`, `--surface`, `--radius-control` …) set from 1–2 |
| Arc components | `web/src/components/arc/` | Copied Arc source, themed only by tokens. Edits marked `SA Nest edit` |
| SA Nest components | `web/src/components/ui/` | What Arc doesn't cover: `StatusBadge`, `ScopeTag`, `EmissionValue`, `CompletenessMeter`, `ScopeSplit`, `StackedBarChart`, `LimitMeter`, `ReadOnlyNotice`, `IconButton`, `Panel`, `FullViewModal` |
| One import | `web/src/components/ui/index.ts` | Every component, Arc and SA Nest: `import { Button, StatusBadge } from "@/components/ui"` |
| Reference | `web/src/app/design-system/` | Foundations, components, patterns |

### Rules for building screens
1. Import components only from `@/components/ui`, never from `components/arc/...` directly.
2. Colours, spacing, radius and type come from tokens (`var(--sn-…)` or Arc roles). No hex values in screens.
3. Show amounts with `EmissionValue`, states with `StatusBadge`, coverage with `CompletenessMeter`, limits with `LimitMeter`.
4. Missing data is `null` → "Missing", never 0.
5. A new component goes into `components/ui`, gets an example on `/design-system`, and is exported from `index.ts`.

### Inventory (57 components)
- **Actions:** Button, IconButton, DropdownMenu
- **Form:** Input, PasswordField, NumberField, Textarea, Select, Combobox, SearchField, DatePicker, Checkbox, Switch, RadioGroup, RadioCards, SegmentedControl, FileDropzone, **PictureRadio** (choose a type by picture), **AssetPicker** ("Which one?": picture, ID, last value; "+ Add a new …" for Org Admins only)
- **Navigation:** Tabs (underline and pill), Breadcrumb, Pagination, UserMenu
- **Data display:** KpiCard, DataTable, FilterToolbar, Badge, StatusBadge, ScopeTag, **EstimatedBadge**, **PictureTile**, **TaskColumns** (Needs data · Done), EmissionValue, ScopeSplit, StackedBarChart, Avatar, AvatarGroup, Timeline, AnimatedCounter
- **Progress and limits:** Progress, CompletenessMeter, UsageMeter, LimitMeter, Stepper, OnboardingChecklist
- **Feedback:** Alert, ReadOnlyNotice, Toast, Skeleton, EmptyState
- **Overlays:** Dialog, Drawer, Popover, Tooltip, FullViewModal (focused multi-step tasks such as adding or importing data)
- **Layout:** Panel

### Source pictures
Activity types are shown with 3D renders on the light `PictureTile` (licence and credits in `web/public/images/sources/CREDITS.md`, not shown in the app); Scope 3 activities use Lucide icons; vehicle
and equipment kinds use Lucide icons on the same tile until matching renders exist (`asset-picture.tsx`).
Main-tab icons are Lucide outlines with a soft fill of the text colour (stronger and purple on the current tab). The credit appears in the source picker;
the list and file names are in `web/public/images/sources/CREDITS.md`. Flow: `specs/add-data-flow.md`.

