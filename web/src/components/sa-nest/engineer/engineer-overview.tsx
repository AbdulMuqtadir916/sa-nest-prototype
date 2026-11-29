"use client";

/* Overview (Engineer tab): this facility's month, the last 12 months and where it comes from. Same as the facility page. */
import { Overview } from "../facilities/facility-page";
import { periodFor, useSources } from "@/lib/sources";
import type { Facility } from "@/types/domain";

export function EngineerOverview({ facility, month }: { facility: Facility; month: string }) {
  const sources = useSources(facility.id, periodFor(month).id);
  return <Overview facility={facility} period={periodFor(month).label} sources={sources} />;
}
