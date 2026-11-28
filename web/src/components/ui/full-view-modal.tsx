"use client";

/*
 * FullViewModal: Arc Dialog stretched to fill the screen (16px margin on desktop, edge to edge on phones).
 * For focused, multi-step tasks such as adding or importing Scope 1 and Scope 2 data.
 * Header (title, description, close) comes from Arc; `aside` adds a fixed left column for context.
 */
import { Dialog, DialogContent } from "@/components/arc/dialog/dialog";
import styles from "./full-view-modal.module.css";

export function FullViewModal({ open, onOpenChange, title, description, aside, children }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** Context column on the left (facility, steps). Stacks on top on phones. */
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent title={title} description={description} className={styles.fullView}>
      <div className={styles.layout} data-aside={aside ? "" : undefined}>
        {aside ? <aside className={styles.aside}>{aside}</aside> : null}
        <div className={styles.main}>{children}</div>
      </div>
    </DialogContent>
  </Dialog>;
}
