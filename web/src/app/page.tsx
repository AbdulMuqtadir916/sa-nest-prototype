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
import { EngineerOverview } from "@/components/sa-nest/engineer/engineer-overview";
import { HistoryView } from "@/components/sa-nest/engineer/history-view";
import { EmissionsTab } from "@/components/sa-nest/emissions/emissions-tab";
import { ReportsTab } from "@/components/sa-nest/reports/reports-tab";
import { SettingsPage } from "@/components/sa-nest/settings/settings-page";
import { OrganisationsTab, RequestsTab } from "@/components/sa-nest/console/console-tabs";
import { OrganisationsTab as ClientOrganisationsTab } from "@/components/sa-nest/organisations/organisations-tab";
import { ALL_ORGS, setOrgScope, useOrgScope, useOrganisations, useScopedFacilities } from "@/lib/organisations";
import { ManagerHome } from "@/components/sa-nest/homes/manager-home";
import { OrgAdminHome } from "@/components/sa-nest/homes/org-admin-home";
import { PlatformAdminHome } from "@/components/sa-nest/homes/platform-admin-home";
import { TabPreview } from "@/components/sa-nest/homes/tab-preview";
import { ROLE_LABEL, ROLE_NAV, ROLE_TABS, can } from "@/lib/roles";
import { useSession } from "@/lib/session";
import { useEmissions } from "@/lib/analytics";
import { periodFor, progressOf, useSources } from "@/lib/sources";
import { currentPeriod, dueDate, homeBanner, periods, today } from "@/mock";
import { activeFacilities, useFacilities, useRequests } from "@/lib/people";
import { useCustomers } from "@/lib/customers";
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
  // Which organisation is shown (lib/organisations): Org Admins switch it; everyone else stays in their own.
  useEffect(() => { setOrgScope(user.orgIds[0] ?? ALL_ORGS); }, [user]);
  const orgScope = useOrgScope();
  const orgList = useOrganisations();
  const [orgsView, setOrgsView] = useState<"list" | "page">("list");
  const [addingOrg, setAddingOrg] = useState(false);
  const scopedFacilities = useScopedFacilities();
  const [facilityId, setFacilityId] = useState(user.facilityIds[0] ?? "");
  const allFacilities = activeFacilities(useFacilities());
  const findFacility = (id: string) => allFacilities.find(f => f.id === id);
  const org = orgList.find(o => o.id === orgScope);
  const orgLabel = orgScope === ALL_ORGS ? "All organisations" : org?.name ?? "";
  const chooseOrg = (id: string) => { setOrgScope(id); if (tab === "orgs") setOrgsView("page"); };
  const facility = findFacility(facilityId);
  const month = period.split(" ")[0];
  const isEngineer = user.role === "engineer";

  // Navigation context: Org Admins switch organisation; other organisation roles see its name; SA-NEST staff see the console.
  const context = user.role === "platform-admin"
    ? { label: "SA-NEST console" }
    : nav.orgSwitcher
      ? { label: orgLabel, mark: org?.mark, items: [
          ...orgList.map(o => ({ label: o.name, onSelect: () => chooseOrg(o.id) })),
          { label: "All organisations", icon: <LayoutGrid size={15} />, separatorBefore: true, onSelect: () => chooseOrg(ALL_ORGS) },
          { label: "Add organisation", icon: <CirclePlus size={15} />, onSelect: () => { setTab("orgs"); setOrgsView("list"); setTimeout(() => setAddingOrg(true), 0); } },
        ] }
      : { label: org?.name ?? "", mark: org?.mark };

  // Banner: Engineers see their facility and what's left to submit; everyone else a greeting and summary.
  const mySources = useSources(isEngineer ? facilityId : undefined, periodFor(period).id);
  const toSubmit = progressOf(mySources).missing.length;
  // Organisation roles: the banner summary is worked out from the same records as everything else.
  const scopeIds = user.role === "org-admin" || user.role === "cxo" ? scopedFacilities.map(f => f.id) : user.role === "manager" ? user.facilityIds : [];
  const e = useEmissions(scopeIds, period);
  const behind = e.byFacility.filter(f => f.total && f.done < f.total).map(f => f.facility.name);
  const awaitingPlan = useCustomers().filter(c => c.status === "Awaiting plan").length;
  const openRequests = useRequests().filter(r => r.status === "open").length;
  const liveSummary: Partial<Record<User["role"], string>> = {
    "platform-admin": awaitingPlan + openRequests
      ? `${[awaitingPlan ? `${awaitingPlan} ${awaitingPlan === 1 ? "customer is" : "customers are"} waiting for a plan` : "", openRequests ? `${openRequests} upgrade ${openRequests === 1 ? "request is" : "requests are"} open` : ""].filter(Boolean).join(", and ")}.`
      : "All customers have a plan and no requests are waiting.",
    "org-admin": e.total === 0 ? `${orgLabel} has no facilities yet. Add the first one in Organisations.` : `${e.periodLabel} data collection is ${e.coverage}% complete.${behind.length ? ` ${behind.length === 1 ? `${behind[0]} still needs` : `${behind.length} facilities still need`} data.` : " Everything is in."}`,
    cxo: `${e.periodLabel} so far: ${e.tonnes.toFixed(1)} tCO₂e, from ${e.coverage}% of sources.${e.ytdChange ? ` Year to date is ${e.ytdChange.replace("−", "")} ${e.ytdChange.startsWith("−") ? "below" : "above"} last year.` : ""}`,
    manager: `Your facilities have submitted ${e.done} of ${e.total} sources for ${e.periodLabel}.${behind.length ? ` ${behind.join(" and ")} ${behind.length === 1 ? "still has" : "still have"} gaps.` : ""}`,
  };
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
        summary: liveSummary[user.role] ?? homeBanner[user.role],
        badge: nav.readOnly ? "View only" : undefined,
      };

  const stickyContext = user.role === "platform-admin" ? "SA-NEST console" : `${isEngineer ? facility?.name : orgLabel} · ${period}`;
  const current = tabs.find(t => t.value === tab) ?? tabs[0];

  let content: React.ReactNode;
  if (tab === "settings") content = user.role === "platform-admin" ? <TabPreview tab={{ value: "settings", label: "Settings", icon: "home", holds: ["SA-NEST staff accounts, plan tiers, factor library"] }} roleLabel={ROLE_LABEL[user.role]} /> : <SettingsPage user={user} />;
  else if (current.value === "orgs") content = <ClientOrganisationsTab user={user} period={period} view={orgsView} onView={setOrgsView} adding={addingOrg} onAdding={setAddingOrg} />;
  else if (current.value === "organisations") content = <OrganisationsTab user={user} />;
  else if (current.value === "requests") content = <RequestsTab user={user} />;
  else if (isEngineer && facility && current.value === "collect") content = <DataCollection key={facility.id} facility={facility} facilities={user.facilityIds.map(id => findFacility(id)).filter((f): f is Facility => Boolean(f))} month={period} canAdd={can(user, "data.add", facility.id)} user={user} />;
  else if (isEngineer && facility && current.value === "overview") content = <EngineerOverview key={facility.id} facility={facility} month={period} />;
  else if (isEngineer && facility && current.value === "history") content = <HistoryView key={facility.id} facility={facility} user={user} month={period} canAdd={can(user, "data.add", facility.id)} />;
  else if (isEngineer && facility && current.value === "reports") content = <ReportsTab key={facility.id} user={user} facility={facility} />;
  else if (current.value === "reports") content = <ReportsTab user={user} />;
  else if (current.value === "emissions") content = <EmissionsTab key={user.id} user={user} period={period} />;
  else if (current.value === "facilities") content = <FacilitiesTab key={`${user.id}-${period}`} user={user} period={period} />;
  else if (current !== tabs[0]) content = <TabPreview tab={current} roleLabel={ROLE_LABEL[user.role]} />;
  else if (user.role === "platform-admin") content = <PlatformAdminHome onNavigate={setTab} />;
  else if (user.role === "org-admin") content = <OrgAdminHome period={period} user={user} onNavigate={t => { if (t === "facilities") setOrgsView("page"); setTab(t === "facilities" ? "orgs" : t); }} />;
  else if (user.role === "cxo") content = <CxoHome period={period} onNavigate={t => setTab(t === "facilities" ? "orgs" : t)} />;
  else if (user.role === "manager") content = <ManagerHome user={user} period={period} onNavigate={setTab} />;
  else content = facility ? <DataCollection key={facility.id} facility={facility} facilities={user.facilityIds.map(id => findFacility(id)).filter((f): f is Facility => Boolean(f))} month={period} canAdd={can(user, "data.add", facility.id)} user={user} /> : null;

  return <AppShell
    user={user}
    tabs={tabs}
    tab={tab}
    onTabChange={t => { if (t === "orgs") setOrgsView("list"); setTab(t); }}
    context={context}
    period={nav.period ? { value: period, options: periods, onChange: setPeriod } : undefined}
    showSettings={nav.settings}
    onSettings={() => setTab("settings")}
    banner={banner}
    stickyContext={stickyContext}
    onSignOut={onSignOut}
  >{content}</AppShell>;
}
