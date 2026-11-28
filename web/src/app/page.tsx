"use client";

/*
 * The app after sign-in. One shell, configured per role (IA.md §3): tabs, navigation, banner and Home all
 * follow the signed-in user's role. Rules come from src/lib/roles.ts, data from src/mock.
 */
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CirclePlus, LayoutGrid } from "lucide-react";
import { AppShell } from "@/components/sa-nest/app-shell";
import { CxoHome } from "@/components/sa-nest/homes/cxo-home";
import { DataCollection } from "@/components/sa-nest/add-data/data-collection";
import { FacilitiesTab } from "@/components/sa-nest/facilities/facilities-tab";
import { ManagerHome } from "@/components/sa-nest/homes/manager-home";
import { OrgAdminHome } from "@/components/sa-nest/homes/org-admin-home";
import { PlatformAdminHome } from "@/components/sa-nest/homes/platform-admin-home";
import { TabPreview } from "@/components/sa-nest/homes/tab-preview";
import { ROLE_LABEL, ROLE_NAV, ROLE_TABS, can } from "@/lib/roles";
import { useSession } from "@/lib/session";
import { periodFor, progressOf, useSources } from "@/lib/sources";
import { currentPeriod, dueDate, findFacility, findOrganisation, homeBanner, organisations, periods, today } from "@/mock";
import type { Facility, User } from "@/types/domain";

const greeting = () => `${today.hour < 12 ? "Good morning" : today.hour < 18 ? "Good afternoon" : "Good evening"}, `;

export default function AppPage() {
  const router = useRouter();
  const { user, ready, signOut } = useSession();
  useEffect(() => { if (ready && !user) router.replace("/login"); }, [ready, user, router]);
  if (!ready || !user) return null;
  return <RoleApp key={user.id} user={user} onSignOut={() => { signOut(); router.replace("/login"); }} />;
}

function RoleApp({ user, onSignOut }: { user: User; onSignOut: () => void }) {
  const tabs = ROLE_TABS[user.role];
  const nav = ROLE_NAV[user.role];
  const [tab, setTab] = useState(tabs[0].value);
  const [period, setPeriod] = useState(currentPeriod);
  const [orgId, setOrgId] = useState(user.orgIds[0] ?? "");
  const [facilityId, setFacilityId] = useState(user.facilityIds[0] ?? "");
  const org = findOrganisation(orgId);
  const facility = findFacility(facilityId);
  const month = period.split(" ")[0];
  const isEngineer = user.role === "engineer";

  // Navigation context: Org Admins switch organisation; other organisation roles see its name; SA-NEST staff see the console.
  const context = user.role === "platform-admin"
    ? { label: "SA-NEST console" }
    : nav.orgSwitcher
      ? { label: org?.name ?? "", mark: org?.mark, items: [
          ...organisations.filter(o => user.orgIds.includes(o.id)).map(o => ({ label: o.name, onSelect: () => setOrgId(o.id) })),
          { label: "All organisations", icon: <LayoutGrid size={15} />, separatorBefore: true },
          { label: "Create organisation", icon: <CirclePlus size={15} /> },
        ] }
      : { label: org?.name ?? "", mark: org?.mark };

  // Banner: Engineers see their facility and what's left to submit; everyone else a greeting and summary.
  const mySources = useSources(isEngineer ? facilityId : undefined, periodFor(period).id);
  const toSubmit = progressOf(mySources).missing.length;
  const banner = isEngineer
    ? {
        date: today.label,
        title: <>Hi, <em>{user.firstName}</em></>,
        picker: user.facilityIds.length > 1 ? { label: facility?.name ?? "", items: user.facilityIds.map(id => ({ label: findFacility(id)?.name ?? id, onSelect: () => setFacilityId(id) })) } : undefined,
        summary: `${user.facilityIds.length > 1 ? "" : `${facility?.name} · `}${toSubmit ? `${toSubmit} ${toSubmit === 1 ? "source" : "sources"} to submit for ${month} · due ${dueDate}` : `All ${month} data submitted`}`,
      }
    : {
        date: today.label,
        title: <>{greeting()}<em>{user.firstName}</em></>,
        summary: homeBanner[user.role],
        badge: nav.readOnly ? "View only" : undefined,
      };

  const stickyContext = user.role === "platform-admin" ? "SA-NEST console" : `${isEngineer ? facility?.name : org?.name} · ${period}`;
  const current = tabs.find(t => t.value === tab) ?? tabs[0];

  let content: React.ReactNode;
  if (current.value === "facilities") content = <FacilitiesTab key={`${user.id}-${period}`} user={user} period={period} />;
  else if (current !== tabs[0]) content = <TabPreview tab={current} roleLabel={ROLE_LABEL[user.role]} />;
  else if (user.role === "platform-admin") content = <PlatformAdminHome />;
  else if (user.role === "org-admin") content = <OrgAdminHome period={period} user={user} />;
  else if (user.role === "cxo") content = <CxoHome period={period} />;
  else if (user.role === "manager") content = <ManagerHome user={user} period={period} />;
  else content = facility ? <DataCollection key={facility.id} facility={facility} facilities={user.facilityIds.map(id => findFacility(id)).filter((f): f is Facility => Boolean(f))} month={period} canAdd={can(user, "data.add", facility.id)} user={user} /> : null;

  return <AppShell
    user={user}
    tabs={tabs}
    tab={tab}
    onTabChange={setTab}
    context={context}
    period={nav.period ? { value: period, options: periods, onChange: setPeriod } : undefined}
    showSettings={nav.settings}
    banner={banner}
    stickyContext={stickyContext}
    onSignOut={onSignOut}
  >{content}</AppShell>;
}
