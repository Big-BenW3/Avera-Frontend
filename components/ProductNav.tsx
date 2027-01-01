"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Bookmark,
  LayoutDashboard,
  Video,
  Code2,
  Lightbulb,
  Inbox,
  Layers,
  Menu,
  Plus,
  Search,
  Settings,
  X,
  BookOpen,
  LogOut,
} from "lucide-react";
import { api } from "@/lib/api";
import { useMe, useSession } from "@/lib/auth";
import { NotificationBell } from "./NotificationBell";
import { AveraLogo } from "./AuthCard";
import { toast } from "./Toast";
const tabs = [
  { href: "/discover", label: "Overview", icon: LayoutDashboard },
  { href: "/spaces", label: "Projects", icon: Layers },
  { href: "/ideas", label: "Proposals", icon: Lightbulb },
  { href: "/inbox", label: "Inbox", icon: Inbox },
  { href: "/inbox?tab=calls", label: "Calls", icon: Video },
  { href: "/spaces?tab=build", label: "Code", icon: Code2 },
  { href: "/saved", label: "Saved", icon: Bookmark },
  { href: "/tutorials", label: "Guides", icon: BookOpen },
];
export function ProductNav() {
  const pathname = usePathname(),
    router = useRouter(),
    { user } = useMe(),
    { signedOut } = useSession();
  const [open, setOpen] = useState(false),
    [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const { data } = useQuery({
    queryKey: ["navigation", "projects", user?.id],
    queryFn: () => api.discover.following(),
    enabled: !!user,
    staleTime: 30_000,
    retry: 1,
  });
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);
  async function logout() {
    try {
      await api.auth.signOut();
      signedOut();
      router.push("/login");
    } catch {
      toast("Could not sign out. Please try again.", "error");
    }
  }
  const [tab, setTab] = useState("");
  useEffect(() => {
    function sync() {
      setTab(new URLSearchParams(location.search).get("tab") || "");
      setOpen(false);
    }
    sync();
    window.addEventListener("avera:tab", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("avera:tab", sync);
    };
  }, [pathname]);
  const active = pathname.startsWith("/spaces")
    ? tab === "build"
      ? "/spaces?tab=build"
      : "/spaces"
    : pathname === "/inbox" && tab === "calls"
      ? "/inbox?tab=calls"
      : pathname;
  const label =
    tabs.find((t) => t.href === active)?.label ??
    (pathname.startsWith("/spaces")
      ? "Projects"
      : pathname.startsWith("/settings")
        ? "Settings"
        : pathname.startsWith("/notifications")
          ? "Notifications"
          : "Profile");
  return (
    <>
      {open && (
        <button
          className="app-nav-backdrop"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={`sidebar app-sidebar${open ? " open" : ""}`}
        aria-label="Workspace navigation"
      >
        <div className="app-sidebar-brand">
          <Link href="/" aria-label="Avera home">
            <AveraLogo />
          </Link>
          <button
            className="btn btn-ghost app-menu-close"
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>
        <nav>
          {tabs.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              onClick={() => {
                setOpen(false);
                setTab(href.split("tab=")[1] || "");
              }}
              href={href}
              className={`navlink${active.startsWith(href.split("?")[0]) && (active === href || active.startsWith(href + "/")) ? " active" : ""}`}
              aria-current={
                active.startsWith(href.split("?")[0]) &&
                (active === href || active.startsWith(href + "/"))
                  ? "page"
                  : undefined
              }
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="row between nav-label">
          <span>Your projects</span>
          <Link href="/spaces/create" aria-label="Create project">
            <Plus size={16} />
          </Link>
        </div>
        {(data?.items ?? []).slice(0, 4).map((s) => (
          <Link
            className={`navlink${pathname === `/spaces/${s.slug}` ? " active" : ""}`}
            href={`/spaces/${s.slug}`}
            key={s.id}
          >
            <span className="space-dot">
              <Layers size={13} />
            </span>
            <span className="nav-project-name">{s.name}</span>
          </Link>
        ))}
        {user && data?.items.length === 0 && (
          <p className="nav-project-empty">Your projects will appear here.</p>
        )}
        <div className="side-bottom">
          <Link
            className={`navlink${pathname.startsWith("/settings") ? " active" : ""}`}
            href="/settings"
          >
            <Settings size={18} />
            Settings
          </Link>
          <div className="profile-mini">
            <span className="avatar">
              {user?.displayName
                .split(" ")
                .map((n) => n[0])
                .slice(0, 2)
                .join("") || "AV"}
            </span>
            <Link href={user ? "/profile" : "/login"}>
              <strong>{user?.displayName || "Sign in to Avera"}</strong>
              <small>Engineering workspace</small>
            </Link>
            {user && (
              <button
                className="btn plain icon"
                aria-label="Sign out"
                onClick={logout}
              >
                <LogOut size={15} />
              </button>
            )}
          </div>
        </div>
      </aside>
      <header className="topbar app-topbar">
        <button
          className="btn plain icon mobile-menu"
          aria-label="Open navigation"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <Menu size={20} />
        </button>
        <div className="crumb">
          Your workspace <span className="crumb-divider">/</span>
          <strong>{label}</strong>
        </div>
        <form
          className="searchbox"
          onSubmit={(e) => {
            e.preventDefault();
            if (query.trim())
              router.push(`/search?q=${encodeURIComponent(query.trim())}`);
          }}
        >
          <Search size={17} />
          <input
            ref={search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search workspace"
            placeholder="Search anything…"
          />
          <span className="key">⌘ K</span>
        </form>
        <div className="top-actions">
          {user && <NotificationBell />}
          <Link
            className="avatar"
            aria-label="Account"
            href={user ? "/profile" : "/login"}
          >
            {user?.displayName.slice(0, 2).toUpperCase() || "AV"}
          </Link>
        </div>
      </header>
    </>
  );
}
