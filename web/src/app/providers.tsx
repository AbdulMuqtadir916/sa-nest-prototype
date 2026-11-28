"use client";

import Image from "next/image";
import Link from "next/link";
import { ArcProvider } from "@/components/arc/lib/arc-provider";
import { SessionProvider } from "@/lib/session";

/* Arc uses Next.js links and images; the mock session tells every screen who is signed in. */
export function Providers({ children }: { children: React.ReactNode }) {
  return <ArcProvider link={Link} image={Image}><SessionProvider>{children}</SessionProvider></ArcProvider>;
}
