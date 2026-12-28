"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import ThemeToggle from "./ThemeToggle";
export function AppFrame({ children }: { children: ReactNode }) {
  const path = usePathname();
  const app =
    /^\/(discover|ideas|spaces|inbox|profile|settings|tutorials|saved|notifications|search)(\/|$)/.test(
      path,
    );
  return (
    <div className={app ? "application-root" : "public-root"}>
      {children}
      <div className="theme-dock">
        <ThemeToggle />
      </div>
    </div>
  );
}
