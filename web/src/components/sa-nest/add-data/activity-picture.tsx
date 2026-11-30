/*
 * The picture for an activity type: its 3D render when there is one (Scope 1 and 2), otherwise an icon on the
 * picture tile (Scope 3: water, purchases, waste, travel). Swap an icon for a render here when one exists.
 */
import { Droplets, Plane, ShoppingBasket, Trash2 } from "lucide-react";
import { activityTypes } from "@/mock";
import type { ActivityTypeId } from "@/types/domain";

const ICONS: Partial<Record<ActivityTypeId, React.ReactNode>> = {
  water: <Droplets />, purchases: <ShoppingBasket />, waste: <Trash2 />, travel: <Plane />,
};

/** Props for PictureTile, PictureRadio, AssetPicker and TaskColumns options. */
export function activityPicture(id: ActivityTypeId): { src?: string; icon?: React.ReactNode } {
  const src = activityTypes[id].image;
  return src ? { src } : { icon: ICONS[id] };
}

/** In words: what each scope covers (headings, scope switch, Add flow). */
export const SCOPE_TITLE = {
  1: "Fuel and refrigerants you use directly",
  2: "Energy you buy",
  3: "Your value chain: water, purchases, waste and travel",
} as const;
