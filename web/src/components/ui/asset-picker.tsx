"use client";

/*
 * AssetPicker: "Which one?" A dropdown of the assets already in a register (vehicles, equipment or meters),
 * each with its picture, ID and last value, so people recognise it instead of remembering a code.
 *   · People who can add assets (Org Admin) get "+ Add a new …" at the bottom: it opens an inline form, never another page.
 *   · Everyone else gets a hint to ask their Org Admin.
 * Keyboard: the trigger opens the list; ↑ ↓ move, Home / End jump, Enter or Space picks, Esc closes.
 * Built on Arc Popover.
 */
import { useId, useRef, useState } from "react";
import { Check, ChevronDown, Plus } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/arc/popover/popover";
import { PictureTile } from "./picture-tile";
import { StatusBadge, type Status } from "./status-badge";
import styles from "./assets.module.css";

export interface AssetOption {
  value: string;
  name: string;
  /** Plate, equipment ID or meter number. */
  code?: string;
  /** One short line: type and last value, e.g. "Truck · last: 1,240 km in October". */
  detail?: string;
  src?: string;
  icon?: React.ReactNode;
  /** This month's state for the asset (missing, submitted…). */
  status?: Status;
}

export function AssetPicker({ label, options, value, onValueChange, placeholder = "Choose one", addLabel, onAddNew, askHint, description }: {
  label: string;
  options: AssetOption[];
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  /** Shown only when onAddNew is set, e.g. "Add a new vehicle". */
  addLabel?: string;
  /** Set only for people who may add assets. */
  onAddNew?: () => void;
  /** For everyone else, e.g. "Not listed? Ask your Org Admin to add it." */
  askHint?: string;
  description?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const selected = options.find(o => o.value === value);
  const optionId = (i: number) => `${id}-opt-${i}`;

  function openList(next: boolean) {
    setOpen(next);
    if (next) setActive(Math.max(0, options.findIndex(o => o.value === value)));
  }
  function pick(i: number) {
    const o = options[i];
    if (!o) return;
    onValueChange(o.value);
    setOpen(false);
  }
  function onKeyDown(e: React.KeyboardEvent) {
    const last = options.length - 1;
    const move = (i: number) => { e.preventDefault(); setActive(i); document.getElementById(optionId(i))?.scrollIntoView({ block: "nearest" }); };
    if (e.key === "ArrowDown") move(Math.min(last, active + 1));
    else if (e.key === "ArrowUp") move(Math.max(0, active - 1));
    else if (e.key === "Home") move(0);
    else if (e.key === "End") move(last);
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(active); }
  }

  return <div className={styles.picker}>
    <span className={styles.groupLabel} id={`${id}-label`}>{label}</span>
    <Popover open={open} onOpenChange={openList}>
      <PopoverTrigger asChild>
        <button type="button" className={styles.pickerTrigger} aria-haspopup="listbox" aria-expanded={open} aria-labelledby={`${id}-label ${id}-value`} data-empty={!selected || undefined}>
          {selected ? <PictureTile src={selected.src} icon={selected.icon} size={40} /> : null}
          <span className={styles.pickerValue} id={`${id}-value`}>
            {selected ? <><b>{selected.name}</b>{selected.code || selected.detail ? <small>{[selected.code, selected.detail].filter(Boolean).join(" · ")}</small> : null}</> : placeholder}
          </span>
          <ChevronDown size={16} aria-hidden="true" className={styles.pickerChevron} />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className={styles.pickerPopover} onOpenAutoFocus={e => { e.preventDefault(); listRef.current?.focus(); }}>
        {options.length ? <div ref={listRef} role="listbox" tabIndex={0} aria-labelledby={`${id}-label`} aria-activedescendant={optionId(active)} className={styles.pickerList} onKeyDown={onKeyDown}>
          {options.map((o, i) => <div key={o.value} id={optionId(i)} role="option" aria-selected={o.value === value} data-active={i === active || undefined}
            className={styles.pickerOption} onClick={() => pick(i)} onMouseMove={() => setActive(i)}>
            <PictureTile src={o.src} icon={o.icon} size={40} />
            <span className={styles.pickerValue}><b>{o.name}</b><small>{[o.code, o.detail].filter(Boolean).join(" · ")}</small></span>
            {o.status ? <StatusBadge status={o.status} /> : null}
            <Check size={15} aria-hidden="true" className={styles.pickerCheck} data-on={o.value === value || undefined} />
          </div>)}
        </div> : <p className={styles.pickerEmpty}>Nothing in this register yet.</p>}
        {onAddNew
          ? <button type="button" className={styles.pickerAdd} onClick={() => { setOpen(false); onAddNew(); }}><Plus size={15} aria-hidden="true" />{addLabel ?? "Add a new one"}</button>
          : askHint ? <p className={styles.pickerHint}>{askHint}</p> : null}
      </PopoverContent>
    </Popover>
    {description ? <span className={styles.pickerDescription}>{description}</span> : null}
  </div>;
}
