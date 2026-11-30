import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { profile } from "@/content/profile";
import { Cursor } from "@/components/layout/Cursor";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { loaderBootScript } from "@/lib/intro";
import { personJsonLd, safeJsonForScript, siteTitle, siteUrl } from "@/lib/site";
import { themeBootScript } from "@/lib/theme-script";

const sans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ui",
  display: "swap",
});
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-code",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteTitle, template: `%s · ${profile.name}` },
  description: profile.seoDescription,
  applicationName: `${profile.name} Portfolio`,
  authors: [{ name: profile.name }],
  creator: profile.name,
  keywords: [
    "Shriyansh Bansal",
    "AI/ML Engineer",
    "Data Analyst",
    "Machine Learning Engineer",
    "Generative AI",
    "LLM",
    "RAG",
    "LangGraph",
    "Power BI",
    "Gurugram",
    "Portfolio",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: `${profile.name} Portfolio`,
    title: siteTitle,
    description: profile.seoDescription,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: siteTitle, description: profile.seoDescription },
  robots: { index: true, follow: true },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: "#080B12",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
  modal,
}: Readonly<{ children: React.ReactNode; modal: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* All inline scripts are build-time constants: no user input ever reaches them. */}
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <script dangerouslySetInnerHTML={{ __html: loaderBootScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonForScript(personJsonLd()) }} />
        <noscript>
          <style>{`#site-loader{display:none!important}[style*="opacity:0"]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body className="min-h-screen">
        <a
          href="#main"
          className="fixed left-4 top-4 z-[200] -translate-y-24 rounded-full bg-fg px-4 py-2 text-sm font-medium text-ink-950 transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>
        <SmoothScroll>
          <Cursor />
          {children}
          {modal}
        </SmoothScroll>
      </body>
    </html>
  );
}
