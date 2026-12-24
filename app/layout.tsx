import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Providers from "./providers";
import Cursor from "@/components/Cursor";
import Nav from "@/components/Nav";
import SiteFooter from "@/components/SiteFooter";
import ConsentBanner from "@/components/consent/ConsentBanner";
import AdSenseScript from "@/components/consent/AdSenseScript";
import { consentRegion } from "@/lib/consentRegion";

const shareTechMono = localFont({ src: "./fonts/share-tech-mono-400.woff2", weight: "400", display: "swap", variable: "--font-share-tech-mono" });
const orbitron = localFont({ src: "./fonts/orbitron-variable.woff2", weight: "400 900", display: "swap", variable: "--font-orbitron" });
const rajdhani = localFont({
  src: [
    { path: "./fonts/rajdhani-300.woff2", weight: "300" },
    { path: "./fonts/rajdhani-400.woff2", weight: "400" },
    { path: "./fonts/rajdhani-600.woff2", weight: "600" },
    { path: "./fonts/rajdhani-700.woff2", weight: "700" },
  ],
  display: "swap",
  variable: "--font-rajdhani",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://jayandrade.com"),
  title: {
    default: "Jay Andrade | Full-Stack Developer",
    template: "%s | Jay Andrade",
  },
  description: "Portfolio of Jay Andrade, a full-stack developer building web applications, AI-enabled products, real-time platforms, and hardware prototypes.",
  alternates: { canonical: "/" },
  other: { "google-adsense-account": "ca-pub-6779169274814993" },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const region = await consentRegion();

  return (
    <html lang="en" className={`${shareTechMono.variable} ${orbitron.variable} ${rajdhani.variable}`} suppressHydrationWarning>
      <body className="scanlines">
        <AdSenseScript region={region} />
        <Providers>
          <Cursor />
          <Nav />
          {children}
          <SiteFooter />
          <ConsentBanner region={region} />
        </Providers>
      </body>
    </html>
  );
}
