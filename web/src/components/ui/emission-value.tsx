/*
 * EmissionValue: the one way to show an amount with its unit (DESIGN.md §7, Numbers).
 * Tabular digits, thousands separators, the unit set smaller and muted.
 * `value === null` means missing data and reads "Missing", never 0 or a dash.
 */
import styles from "./ui.module.css";

export interface EmissionValueProps {
  value: number | null;
  unit?: string;
  decimals?: number;
  size?: "sm" | "md" | "lg";
  /** Coverage note shown under large values, e.g. "Based on 24 of 31 sources". */
  basis?: string;
}

export function formatAmount(value: number, decimals = 1) {
  return value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export function EmissionValue({ value, unit = "tCO₂e", decimals = 1, size = "md", basis }: EmissionValueProps) {
  return <span className={styles.emission} data-size={size}>
    {value === null
      ? <span className={styles.emissionMissing}>Missing</span>
      : <><span className={`${styles.emissionNumber} num`}>{formatAmount(value, decimals)}</span>{unit ? <span className={styles.emissionUnit}>{unit}</span> : null}</>}
    {basis ? <span className={styles.emissionBasis}>{basis}</span> : null}
  </span>;
}
