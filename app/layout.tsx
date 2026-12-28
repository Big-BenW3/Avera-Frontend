import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./prototype.css";
import "./redesign.css";
import { AppFrame } from "@/components/AppFrame";
import { AveraProviders } from "@/lib/query";
import { AuthProvider } from "@/lib/auth";
import { ThemeProvider } from "@/lib/theme";
import { Toaster } from "@/components/Toast";

// Fonts are self-hosted from /public/fonts (woff2) so the production build has
// zero network dependency on Google Fonts at build time: the `next/font/google`
// loader is flaky under CI/offline and crashes the webpack build. Local fonts are
// baked in at compile time and preloaded, which is also faster in production.

// Body: Plus Jakarta Sans 400-700. Warm geometric sans for app copy and data.
const jakarta = localFont({
  src: [
    {
      path: "../public/fonts/PlusJakartaSans-400-latin.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/PlusJakartaSans-500-latin.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../public/fonts/PlusJakartaSans-600-latin.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../public/fonts/PlusJakartaSans-700-latin.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  display: "swap",
  variable: "--font-jakarta",
  preload: true,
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

// Runs before first paint: stored choice wins, then the operating system
// preference, then light. Must stay in step with lib/theme.tsx.
const themeInit = `(function(){try{var t=localStorage.getItem('avera-theme');var d=document.documentElement;if(t==='light'||t==='dark'){d.dataset.theme=t;}else{d.dataset.theme=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}}catch(e){document.documentElement.dataset.theme='light';}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${jakarta.variable} ${newsreader.variable} ${dmMono.variable}`}
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <ThemeProvider>
          <AveraProviders>
            <AuthProvider>
              <AppFrame>{children}</AppFrame>
            </AuthProvider>
            <Toaster />
          </AveraProviders>
        </ThemeProvider>
      </body>
    </html>
  );
}
