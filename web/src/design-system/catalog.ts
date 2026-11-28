/*
 * Token catalog for the /design-system page. Lists token NAMES; the page reads their live values from CSS,
 * so tokens.css stays the single source of truth.
 */

export const paletteScales: { name: string; use: string; steps: string[] }[] = [
  { name: "Purple", use: "Brand. Primary actions, selection, focus, Scope 1.", steps: ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900"] },
  { name: "Green", use: "Complete, submitted, Scope 2. Never decoration.", steps: ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900"] },
  { name: "Ink", use: "Text and dark chrome (navigation, banner).", steps: ["900", "800", "700", "600", "500"] },
  { name: "Neutral", use: "Surfaces, borders, secondary text. Cool, biased toward ink.", steps: ["0", "25", "50", "100", "150", "200", "300", "400", "500", "600"] },
  { name: "Amber", use: "Attention: missing data, near a limit, expiring.", steps: ["50", "100", "500", "700", "900"] },
  { name: "Red", use: "Errors, at a limit, destructive actions.", steps: ["50", "100", "500", "700", "900"] },
  { name: "Cyan", use: "Reserved for Scope 3 (not in V1).", steps: ["500", "700"] },
];

export const semanticColors: { token: string; label: string; note: string }[] = [
  { token: "--sn-scope-1", label: "Scope 1", note: "Fuel and refrigerants used directly" },
  { token: "--sn-scope-2", label: "Scope 2 (location-based)", note: "Energy bought" },
  { token: "--sn-scope-2-market", label: "Scope 2 (market-based)", note: "Shown dashed" },
  { token: "--sn-scope-3", label: "Scope 3", note: "Reserved" },
  { token: "--sn-status-complete", label: "Complete", note: "Submitted, active, open" },
  { token: "--sn-status-missing", label: "Missing / attention", note: "Missing data, expiring, near limit" },
  { token: "--sn-status-error", label: "Error / at limit", note: "Errors and destructive actions" },
  { token: "--sn-status-info", label: "Info", note: "Invited, revised, awaiting" },
  { token: "--sn-status-neutral", label: "Neutral", note: "Not applicable, closed, deactivated" },
];

export const roleTokens: { token: string; use: string }[] = [
  { token: "--background", use: "Page canvas" },
  { token: "--surface", use: "Cards, panels" },
  { token: "--surface-muted", use: "Table headers, tracks, hover rows" },
  { token: "--foreground", use: "Headings, values" },
  { token: "--text-secondary", use: "Body copy" },
  { token: "--text-muted", use: "Labels, captions, units" },
  { token: "--border", use: "Card and input borders" },
  { token: "--border-strong", use: "Hover borders" },
  { token: "--accent", use: "Primary accent, focus, selection" },
];

export const typeScale: { token: string; size: string; use: string; sample: string; weight?: number }[] = [
  { token: "--sn-text-3xl", size: "30px", use: "Page title, greeting", sample: "Good morning, Omar", weight: 500 },
  { token: "--sn-text-number", size: "26px", use: "KPI values", sample: "1,286.4", weight: 500 },
  { token: "--sn-text-2xl", size: "24px", use: "Page title on mobile", sample: "Doha Hotel", weight: 500 },
  { token: "--sn-text-xl", size: "18px", use: "Section title", sample: "Scope 2 · Energy you buy", weight: 500 },
  { token: "--sn-text-lg", size: "15px", use: "Panel title", sample: "Monthly emissions", weight: 500 },
  { token: "--sn-text-md", size: "14px", use: "Body", sample: "November data collection is 77% complete." },
  { token: "--sn-text-sm", size: "13px", use: "Secondary text, table cells, controls", sample: "Based on 24 of 31 sources" },
  { token: "--sn-text-xs", size: "12px", use: "Captions, meta, units", sample: "Last month 10,500 TRh" },
];

export const spacing = ["1", "2", "3", "4", "5", "6", "8", "10", "12", "16"];

export const radii: { token: string; value: string; use: string }[] = [
  { token: "--sn-radius-bar", value: "4px", use: "Progress and chart bars" },
  { token: "--sn-radius-tag", value: "6px", use: "Tags, small badges" },
  { token: "--sn-radius-control", value: "8px", use: "Buttons, inputs, tabs, tiles in cards" },
  { token: "--sn-radius-card", value: "12px", use: "Cards, panels, banner, dialogs" },
];

export const elevations: { token: string; name: string; use: string }[] = [
  { token: "--sn-shadow-none", name: "Flat", use: "Every card at rest: a 1px border, no shadow" },
  { token: "--sn-shadow-hover", name: "Hover", use: "Clickable cards only, with a 1px lift" },
  { token: "--sn-shadow-float", name: "Floating", use: "Menus, popovers, drawers, dialogs" },
];
