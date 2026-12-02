import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Sora } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { MobileTabBar } from "@/components/site/mobile-tab-bar";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const sora = Sora({ subsets: ["latin"], variable: "--font-display", display: "swap", weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  title: { default: "SOO — Dalbo. Soo gaar.", template: "%s · SOO" },
  description:
    "SOO delivers food, groceries, shopping and courier packages across Somaliland. Order from local restaurants and shops in minutes.",
  applicationName: "SOO",
  keywords: ["SOO", "delivery", "Borama", "Somaliland", "food delivery", "grocery", "courier"],
};

export const viewport: Viewport = {
  themeColor: "#102E26",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${sora.variable}`}>
      <body className="min-h-dvh antialiased">
        <Providers>
          <SiteHeader />
          <main className="pb-24 md:pb-0">{children}</main>
          <SiteFooter />
          <MobileTabBar />
        </Providers>
      </body>
    </html>
  );
}
