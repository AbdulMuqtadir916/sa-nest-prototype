"use client";

/*
 * IconButton: an icon-only Arc Button. The label is required (it is the accessible name and the tooltip),
 * so an icon is never a mystery.
 */
import { forwardRef } from "react";
import { Button, type ButtonProps } from "@/components/arc/button/button";
import { Tooltip } from "@/components/arc/tooltip/tooltip";
import styles from "./ui.module.css";

export interface IconButtonProps extends Omit<ButtonProps, "children" | "aria-label"> {
  label: string;
  icon: React.ReactNode;
  /** Show the label as a tooltip on hover and focus (default true). */
  tooltip?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton({ label, icon, tooltip = true, variant = "ghost", size = "sm", className, ...props }, ref) {
  const button = <Button ref={ref} variant={variant} size={size} aria-label={label} className={[styles.iconButton, className].filter(Boolean).join(" ")} data-size={size} {...props}>{icon}</Button>;
  return tooltip ? <Tooltip content={label}>{button}</Tooltip> : button;
});
