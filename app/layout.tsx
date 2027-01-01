import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./prototype.css";
import "./redesign.css";
import "./studio.css";
import { AppFrame } from "@/components/AppFrame";
import { AveraProviders } from "@/lib/query";
import { AuthProvider } from "@/lib/auth";
import { Toaster } from "@/components/Toast";

// Fonts are self-hosted from /public/fonts (woff2) so the production build has
// zero network dependency on Google Fonts at build time: the `next/font/google`
// loader is flaky under CI/offline and crashes the webpack build. Local fonts are
// baked in at compile time and preloaded, which is also faster in production.

const geist = localFont({
  src: [
    { path: "../public/fonts/Geist-400.ttf", weight: "400" },
    { path: "../public/fonts/Geist-500.ttf", weight: "500" },
    { path: "../public/fonts/Geist-600.ttf", weight: "600" },
    { path: "../public/fonts/Geist-700.ttf", weight: "700" },
    { path: "../public/fonts/Geist-800.ttf", weight: "800" },
  ],
  display: "swap",
  variable: "--font-jakarta",
});

// Display: Newsreader variable serif for page titles and marketing headlines.
const newsreader = localFont({
  src: [
    {
      path: "../public/fonts/Newsreader-var.woff2",
      weight: "400 700",
      style: "normal",
    },
    {
      path: "../public/fonts/Newsreader-var-italic.woff2",
      weight: "400 700",
      style: "italic",
    },
  ],
  display: "swap",
  variable: "--font-newsreader",
  preload: false,
});

// Monospace / labels / code: DM Mono latin 400 & 500.
const dmMono = localFont({
  src: [
    {
      path: "../public/fonts/DMMono-400-latin.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/DMMono-500-latin.woff2",
      weight: "500",
      style: "normal",
    },
  ],
  display: "swap",
  variable: "--font-dm",
  preload: true,
});

export const metadata: Metadata = {
  title: "Avera: The Engineering & Product Platform for Builders",
  description:
    "Spaces, live roadmaps, Git-integrated tasks, and real-time collaboration for technical teams.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      data-theme="light"
      lang="en"
      suppressHydrationWarning
      className={`${geist.variable} ${newsreader.variable} ${dmMono.variable}`}
    >
      <body>
        <AveraProviders>
          <AuthProvider>
            <AppFrame>{children}</AppFrame>
          </AuthProvider>
          <Toaster />
        </AveraProviders>
      </body>
    </html>
  );
}
