"use client";

/*
 * Mock asset store: the registers (vehicles, equipment, meters), starting from src/mock/assets.ts.
 * In memory only. Only the Org Admin can add an asset (PRODUCT.md §4); the add flow does it inline.
 * A backend replaces addAsset() with a write and useAssets() with a read.
 */
import { useSyncExternalStore } from "react";
import { assets as seed, notApplicable as naSeed } from "@/mock";
import type { ActivityTypeId, Asset, NotApplicable, User } from "@/types/domain";
import { can } from "./roles";
import { todayLabel } from "./records";

let store: Asset[] = seed;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

export function useAssets(): Asset[] {
  return useSyncExternalStore(subscribe, () => store, () => store);
}

/*
 * Categories marked not applicable, with the reason (PRODUCT.md §5: every category is covered by an asset or N/A).
 * Org Admin only. Adding an asset for a category removes its N/A, since it now applies.
 */
let naStore: NotApplicable[] = naSeed;
const naListeners = new Set<() => void>();
const naSubscribe = (listener: () => void) => { naListeners.add(listener); return () => { naListeners.delete(listener); }; };

export function useNotApplicable(): NotApplicable[] {
  return useSyncExternalStore(naSubscribe, () => naStore, () => naStore);
}

export function markNotApplicable(user: User, facilityId: string, activityTypeId: ActivityTypeId, reason: string): { ok: true } | { ok: false; error: string } {
  if (!can(user, "asset.manage", facilityId)) return { ok: false, error: "Only an Org Admin can mark a category as not applicable." };
  if (!reason.trim()) return { ok: false, error: "Say why it doesn't apply, for example \"Chillers removed in the 2026 refit\"." };
  naStore = [...naStore.filter(n => !(n.facilityId === facilityId && n.activityTypeId === activityTypeId)), { facilityId, activityTypeId, reason: reason.trim(), by: user.name, on: todayLabel() }];
  naListeners.forEach(l => l());
  return { ok: true };
}

export type AddAssetResult = { ok: true; asset: Asset } | { ok: false; error: string };

export function addAsset(user: User, asset: Omit<Asset, "id" | "addedBy" | "addedOn">): AddAssetResult {
  if (!can(user, "asset.add", asset.facilityId)) return { ok: false, error: "Only an Org Admin, or an Engineer at this facility, can add vehicles, equipment or meters." };
  const name = asset.name.trim();
  if (!name) return { ok: false, error: "Give it a name, such as \"Delivery truck 03\"." };
  const code = asset.code?.trim();
  if (code && store.some(a => a.facilityId === asset.facilityId && a.code?.toLowerCase() === code.toLowerCase() && !a.archived)) {
    return { ok: false, error: `${code} is already in this register. Pick it from the list instead.` };
  }
  const created: Asset = { ...asset, name, code: code || undefined, id: `a-${asset.facilityId}-${Date.now()}`, addedBy: user.name, addedOn: todayLabel() };
  store = [...store, created];
  listeners.forEach(l => l());
  // The category applies now: drop any not-applicable mark for it here.
  const before = naStore.length;
  naStore = naStore.filter(n => !(n.facilityId === created.facilityId && created.uses.includes(n.activityTypeId)));
  if (naStore.length !== before) naListeners.forEach(l => l());
  return { ok: true, asset: created };
}

/** Archive an asset: it stops asking for data from now on; its records stay (PRODUCT.md §5, never delete data). */
export function archiveAsset(user: User, assetId: string): AddAssetResult {
  const asset = store.find(a => a.id === assetId);
  if (!asset) return { ok: false, error: "That asset no longer exists." };
  if (!can(user, "asset.manage", asset.facilityId)) return { ok: false, error: "Only an Org Admin can archive vehicles, equipment or meters." };
  const archived: Asset = { ...asset, archived: true };
  store = store.map(a => (a.id === assetId ? archived : a));
  listeners.forEach(l => l());
  return { ok: true, asset: archived };
}
