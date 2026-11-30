"use client";

/*
 * Assets tab on the facility page: the register of vehicles, equipment and meters, and what each one reports.
 * Assets normally arrive inside the Add flow; this is where people look them up, and where the Org Admin can add one
 * up front or archive one that's gone (it stops asking for data; its records stay). Everyone else views only.
 */
import { useState } from "react";
import { Archive, Plus } from "lucide-react";
import { Button, Checkbox, Dialog, DialogContent, PictureRadio, PictureTile, StatusBadge, Textarea } from "@/components/ui";
import { activityOrder, activityTypes, fuelLabels, kindLabel } from "@/mock";
import { archiveAsset, markNotApplicable, useAssets, useNotApplicable } from "@/lib/assets";
import { can } from "@/lib/roles";
import { periodFor, useSources } from "@/lib/sources";
import type { ActivityTypeId, Asset, AssetType, Facility, User } from "@/types/domain";
import { kindPicture } from "../add-data/asset-picture";
import { NewAssetForm } from "../add-data/new-asset-form";
import { activityPicture } from "../add-data/activity-picture";
import styles from "./facilities.module.css";

const GROUPS: { type: AssetType; title: string; empty: string }[] = [
  { type: "vehicle", title: "Vehicles", empty: "No vehicles here." },
  { type: "equipment", title: "Equipment", empty: "No fuel-burning or refrigerant equipment recorded." },
  { type: "meter", title: "Meters", empty: "No meters recorded." },
];

export function AssetsPanel({ facility, user, period }: { facility: Facility; user: User; period: string }) {
  const assets = useAssets().filter(a => a.facilityId === facility.id);
  const sources = useSources(facility.id, periodFor(period).id);
  const canManage = can(user, "asset.add", facility.id);
  const canArchive = can(user, "asset.manage", facility.id);
  const [adding, setAdding] = useState(false);
  const [archiving, setArchiving] = useState<Asset | null>(null);
  const [notice, setNotice] = useState<string>();
  const active = assets.filter(a => !a.archived);
  const archived = assets.filter(a => a.archived);
  const na = useNotApplicable().filter(n => n.facilityId === facility.id);

  const statusOf = (a: Asset) => {
    const s = sources.find(x => x.asset?.id === a.id);
    if (!s) return null;
    return s.current ? (s.current.basis === "estimated" ? "estimated" : "submitted") : "missing";
  };
  const detailOf = (a: Asset) => [
    kindLabel(a.kind),
    a.fuel ? fuelLabels[a.fuel] : undefined,
    a.refrigerant,
    a.supplier,
    a.type === "vehicle" ? `reports in ${a.defaultUnit === "km" ? "km" : "litres"}` : undefined,
  ].filter(Boolean).join(" · ");

  return <section className={styles.assets} aria-label="Assets">
    <header className={styles.sectionHead}>
      <div>
        <h3>Assets at {facility.name}</h3>
        <p>{active.length} in use{archived.length ? ` · ${archived.length} archived` : ""}. Each one asks for data every month for what it uses.</p>
      </div>
      {canManage ? <Button variant="secondary" onClick={() => setAdding(true)}><Plus size={15} />Add asset</Button> : null}
    </header>
    {notice ? <p className={styles.notice} role="status">{notice}</p> : null}

    {GROUPS.map(g => {
      const list = active.filter(a => a.type === g.type);
      if (!list.length && g.type === "vehicle" && facility.id !== "org") return null;
      return <div key={g.type} className={styles.assetGroup}>
        <h4>{g.title} <span className="num">{list.length}</span></h4>
        {list.length ? <ul className={styles.assetList}>
          {list.map(a => {
            const status = statusOf(a);
            return <li key={a.id}>
              <PictureTile {...kindPicture(a.kind)} size={44} />
              <span className={styles.assetMain}>
                <span className={styles.assetName}><b>{a.name}</b>{a.code ? <small>{a.code}</small> : null}</span>
                <small>{detailOf(a)}</small>
              </span>
              <span className={styles.assetUses}>{a.uses.map(u => <span key={u} className={styles.useTag}>{activityTypes[u].label}</span>)}</span>
              <span className={styles.assetMeta}><small>Added by {a.addedBy}</small><small>{a.addedOn}</small></span>
              <span className={styles.assetStatus}>{status ? <StatusBadge status={status} /> : null}</span>
              {canArchive ? <Button variant="ghost" size="sm" onClick={() => setArchiving(a)} aria-label={`Archive ${a.name}`}><Archive size={14} />Archive</Button> : null}
            </li>;
          })}
        </ul> : <p className={styles.muted}>{g.empty}</p>}
      </div>;
    })}

    {na.length ? <div className={styles.assetGroup}>
      <h4>Not applicable here</h4>
      <ul className={styles.naList}>{na.map(n => <li key={n.activityTypeId}><b>{activityTypes[n.activityTypeId].label}</b> · {n.reason} <small>({n.by}, {n.on})</small></li>)}</ul>
    </div> : null}

    {archived.length ? <details className={styles.archived}>
      <summary>Archived ({archived.length}): no longer asks for data, records kept</summary>
      <ul className={styles.assetList}>{archived.map(a => <li key={a.id} data-archived>
        <PictureTile {...kindPicture(a.kind)} size={36} muted />
        <span className={styles.assetMain}><span className={styles.assetName}><b>{a.name}</b>{a.code ? <small>{a.code}</small> : null}</span><small>{detailOf(a)}</small></span>
      </li>)}</ul>
    </details> : null}

    {/* Add an asset up front (it normally arrives inside the Add flow): pick what it reports by picture, then the details. */}
    {adding ? <AddAssetDialog facility={facility} user={user} period={period} na={na}
      onClose={() => setAdding(false)}
      onCreated={asset => { setAdding(false); setNotice(`${asset.name} added. It now asks for ${activityTypes[asset.uses[0]].label.toLowerCase()} every month.`); }} /> : null}

    {archiving ? <ArchiveDialog asset={archiving} others={active.filter(a => a.id !== archiving.id)} user={user} facility={facility}
      onClose={() => setArchiving(null)} onDone={message => { setNotice(message); setArchiving(null); }} /> : null}
  </section>;
}

/*
 * Archive confirmation. When this is the last asset covering a category here, ask to mark the category not applicable
 * (with a reason), so every category stays covered or N/A (PRODUCT.md §5). Ticked by default; the reason is required.
 */
function ArchiveDialog({ asset, others, user, facility, onClose, onDone }: {
  asset: Asset; others: Asset[]; user: User; facility: Facility;
  onClose: () => void; onDone: (message: string) => void;
}) {
  const emptied = asset.uses.filter(u => !others.some(a => a.uses.includes(u)));
  const [mark, setMark] = useState<Record<string, boolean>>(() => Object.fromEntries(emptied.map(u => [u, true])));
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [error, setError] = useState<string>();

  function confirm() {
    const missingReason = emptied.find(u => mark[u] && !reasons[u]?.trim());
    if (missingReason) { setError(`Say why ${activityTypes[missingReason].label.toLowerCase()} doesn't apply here any more.`); return; }
    const r = archiveAsset(user, asset.id);
    if (!r.ok) { setError(r.error); return; }
    const marked = emptied.filter(u => mark[u]);
    marked.forEach(u => markNotApplicable(user, facility.id, u, reasons[u]));
    onDone(`${asset.name} archived. Its past records stay in the history.${marked.length ? ` ${marked.map(u => activityTypes[u].label).join(", ")} marked not applicable.` : ""}`);
  }

  return <Dialog open onOpenChange={o => { if (!o) onClose(); }}>
    <DialogContent title={`Archive ${asset.name}?`} description="It stops asking for data from this month. Nothing is deleted: its records and versions stay in the history and in reports.">
      <div className={styles.dialogBody}>
        {emptied.map(u => {
          const label = activityTypes[u].label;
          return <div key={u} className={styles.naPrompt}>
            <p>This is the last asset at {facility.name} for <b>{label.toLowerCase()}</b>. Every category needs an asset or a reason it doesn&rsquo;t apply.</p>
            <Checkbox label={`Mark ${label.toLowerCase()} as not applicable here`} checked={Boolean(mark[u])} onCheckedChange={v => { setMark(m => ({ ...m, [u]: v === true })); setError(undefined); }} />
            {mark[u]
              ? <Textarea label="Why doesn't it apply?" placeholder="Chillers removed in the 2026 refit" value={reasons[u] ?? ""} onChange={e => { const value = e.target.value; setReasons(r => ({ ...r, [u]: value })); setError(undefined); }} />
              : <p className={styles.warnLine}>Then nothing covers {label.toLowerCase()} here. It will be flagged until you add another asset or mark it not applicable.</p>}
          </div>;
        })}
        {error ? <p className={styles.error} role="alert">{error}</p> : null}
        <div className={styles.dialogActions}>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="danger" onClick={confirm}>Archive</Button>
        </div>
      </div>
    </DialogContent>
  </Dialog>;
}

function AddAssetDialog({ facility, user, period, na, onClose, onCreated }: {
  facility: Facility; user: User; period: string; na: { activityTypeId: ActivityTypeId; reason: string }[];
  onClose: () => void; onCreated: (asset: Asset) => void;
}) {
  const [activityId, setActivityId] = useState<ActivityTypeId | null>(null);
  const activity = activityId ? activityTypes[activityId] : null;
  const naReason = na.find(n => n.activityTypeId === activityId)?.reason;
  const NOUN = { vehicle: "vehicle", equipment: "equipment", meter: "meter", supplier: "supplier or contract" } as const;

  return <Dialog open onOpenChange={o => { if (!o) onClose(); }}>
    <DialogContent className={styles.assetDialog} title={`Add an asset to ${facility.name}`} description={`It joins the register and asks for data every month from ${period}.`}>
      <div className={styles.assetDialogBody}>
        <PictureRadio label="1. What will it report?" value={activityId} onValueChange={v => setActivityId(v as ActivityTypeId)} minColumnWidth={150}
          options={activityOrder.map(id => ({
            value: id, label: activityTypes[id].label, ...activityPicture(id),
            description: `Scope ${activityTypes[id].scope}${na.some(n => n.activityTypeId === id) ? " · not applicable here" : ""}`,
          }))} />

        {activity ? <>
          {naReason ? <p className={styles.naNote}>{activity.label} is marked not applicable here (&ldquo;{naReason}&rdquo;). Adding this asset makes it count again.</p> : null}
          <div className={styles.stepDivider}><span>2. About the {NOUN[activity.assetType]}</span></div>
          <NewAssetForm key={activity.id} variant="plain" facility={facility} activity={activity} user={user}
            submitLabel={`Add ${NOUN[activity.assetType]}`} onCreated={onCreated} onCancel={onClose} />
        </> : <div className={styles.pickFirst}>
          <span>Choose what it reports to see the details to fill in.</span>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
        </div>}
      </div>
    </DialogContent>
  </Dialog>;
}
