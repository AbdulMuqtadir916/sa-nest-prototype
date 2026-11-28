import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import "@/components/arc/foundation.css";
import "@/design-system/tokens.css";
import "./globals.css";
import { Providers } from "./providers";

const plex = IBM_Plex_Sans({
  variable: "--font-plex",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SA Nest",
  description: "Carbon accounting for Scope 1 and Scope 2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={plex.variable}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
