/*
 * The picture for each kind of asset. Vehicles and equipment use Lucide icons on the picture tile until we have
 * matching renders; meters reuse their activity's 3D render. Swap an icon for `src` here when a render exists.
 */
import { AirVent, Bike, Bus, Car, CookingPot, Droplets, Factory, Flame, Forklift, Heater, Leaf, Package, Plane, Recycle, Refrigerator, Snowflake, Trash2, Truck, Utensils, Van, Wrench, Zap } from "lucide-react";
import { PictureTile } from "@/components/ui";
import { activityTypes } from "@/mock";
import type { AssetKind } from "@/types/domain";

const ICONS: Partial<Record<AssetKind, React.ReactNode>> = {
  car: <Car />, van: <Van />, truck: <Truck />, bus: <Bus />, motorbike: <Bike />, forklift: <Forklift />,
  generator: <Zap />, boiler: <Heater />, chiller: <Snowflake />, "ac-unit": <AirVent />, cooker: <CookingPot />, fridge: <Refrigerator />,
  water: <Droplets />,
  "spend-food": <Utensils />, "spend-goods": <Package />, "spend-services": <Wrench />,
  "waste-landfill": <Trash2 />, "waste-recycling": <Recycle />, "waste-compost": <Leaf />, "waste-incineration": <Flame />,
  "travel-agency": <Plane />,
};
const IMAGES: Partial<Record<AssetKind, string>> = {
  electricity: activityTypes.electricity.image, cooling: activityTypes.cooling.image, heat: activityTypes.heat.image,
};

/** Props for PictureTile, PictureRadio, AssetPicker and TaskColumns options. */
export function kindPicture(kind: AssetKind): { src?: string; icon?: React.ReactNode } {
  return IMAGES[kind] ? { src: IMAGES[kind] } : { icon: ICONS[kind] ?? <Factory /> };
}

export function AssetPicture({ kind, size = 56 }: { kind: AssetKind; size?: number }) {
  return <PictureTile size={size} {...kindPicture(kind)} />;
}
