/*
 * The picture for each kind of asset. Vehicles and equipment use Lucide icons on the picture tile until we have
 * matching renders; meters reuse their activity's NVIDIA render. Swap an icon for `src` here when a render exists.
 */
import { AirVent, Bike, Bus, Car, CookingPot, Factory, Forklift, Heater, Refrigerator, Snowflake, Truck, Van, Zap } from "lucide-react";
import { PictureTile } from "@/components/ui";
import { activityTypes } from "@/mock";
import type { AssetKind } from "@/types/domain";

const ICONS: Partial<Record<AssetKind, React.ReactNode>> = {
  car: <Car />, van: <Van />, truck: <Truck />, bus: <Bus />, motorbike: <Bike />, forklift: <Forklift />,
  generator: <Zap />, boiler: <Heater />, chiller: <Snowflake />, "ac-unit": <AirVent />, cooker: <CookingPot />, fridge: <Refrigerator />,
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
