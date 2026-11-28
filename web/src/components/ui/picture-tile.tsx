/*
 * PictureTile: the square that makes a source, asset or type recognisable at a glance.
 * Either a picture (NVIDIA SimReady render) or, where there's no render yet, a Lucide icon on the same tile.
 */
import Image from "next/image";
import styles from "./assets.module.css";

export function PictureTile({ src, icon, size = 56, muted = false }: {
  /** Image path. Decorative: the name beside it carries the meaning. */
  src?: string;
  /** Used when there's no image. */
  icon?: React.ReactNode;
  size?: number;
  muted?: boolean;
}) {
  return <span className={styles.tile} style={{ width: size, height: size, "--tile-icon": `${Math.round(size * .46)}px` } as React.CSSProperties} data-muted={muted || undefined} aria-hidden="true">
    {src ? <Image src={src} alt="" width={size} height={size} /> : icon}
  </span>;
}
