"use client";

/*
 * PictureRadio: choose a type by its picture (car, van, truck · generator, boiler, chiller).
 * Built on Arc RadioCards, so it keeps one tab stop, arrow keys and the gliding selection ring.
 */
import { RadioCards } from "@/components/arc/radio-cards/radio-cards";
import { PictureTile } from "./picture-tile";
import styles from "./assets.module.css";

export interface PictureOption {
  value: string;
  label: string;
  description?: string;
  /** Image path, or an icon when there's no image. */
  src?: string;
  icon?: React.ReactNode;
}

export function PictureRadio({ label, options, value, onValueChange, minColumnWidth = 116 }: {
  /** Names the group for screen readers and shows above it. */
  label: string;
  options: PictureOption[];
  value?: string | null;
  onValueChange: (value: string) => void;
  minColumnWidth?: number;
}) {
  return <div className={styles.pictureRadio}>
    <span className={styles.groupLabel} aria-hidden="true">{label}</span>
    <RadioCards value={value ?? null} onValueChange={onValueChange} minColumnWidth={minColumnWidth} aria-label={label}
      options={options.map(o => ({
        value: o.value,
        label: <span className={styles.pictureOption}><PictureTile src={o.src} icon={o.icon} size={48} /><span>{o.label}</span></span>,
        description: o.description,
      }))} />
  </div>;
}
