"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Code2,
  Palette,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useMe } from "@/lib/auth";
import { ProductNav } from "@/components/ProductNav";
import { FieldError } from "@/components/Modal";
import ThemeToggle from "@/components/ThemeToggle";
import { toast } from "@/components/Toast";
const tabs = [
  ["general", "General"],
  ["notifications", "Notifications"],
  ["ai", "AI & memory"],
  ["privacy", "Privacy & safety"],
  ["integrations", "Integrations"],
];
export default function SettingsPage() {
  const { user } = useMe();
  const [active, setActive] = useState("general"),
    [states, setStates] = useState({
      weekly: true,
      mentions: true,
      ai: true,
      memory: false,
    }),
    [error, setError] = useState<string | null>(null),
    [mfaUrl, setMfaUrl] = useState<string | null>(null),
    [mfaCode, setMfaCode] = useState(""),
    [mfaMessage, setMfaMessage] = useState<string | null>(null),
    [blockId, setBlockId] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    const tab = new URLSearchParams(location.search).get("tab");
    if (tabs.some(([k]) => k === tab)) setActive(tab!);
    try {
      const stored = JSON.parse(localStorage.getItem("avera-settings") || "{}");
      setStates((p) => ({
        ...p,
        ...Object.fromEntries(
          Object.entries(stored).filter(
            ([k, v]) =>
              ["weekly", "mentions", "ai", "memory"].includes(k) &&
              typeof v === "boolean",
          ),
        ),
      }));
    } catch {}
  }, []);
  function flip(key: keyof typeof states) {
    const next = { ...states, [key]: !states[key] };
    setStates(next);
    try {
      localStorage.setItem("avera-settings", JSON.stringify(next));
      toast("Preference saved on this device.");
    } catch {
      setError("This browser couldn’t remember your preference.");
    }
  }
  async function enroll() {
    setBusy(true);
    setError(null);
    try {
      const result = await api.auth.mfaEnroll();
      setMfaUrl(result.otpauthUrl);
      setMfaMessage(
        "Add this setup address to your authenticator, then enter its six-digit code.",
      );
    } catch (e) {
      setError(
        e instanceof ApiError ? e.message : "Could not start two-factor setup.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function confirm(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.auth.mfaConfirm(mfaCode.replace(/\s/g, ""));
      setMfaUrl(null);
      setMfaCode("");
      setMfaMessage("Two-factor authentication is enabled.");
      toast("Two-factor authentication enabled.");
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : "That code didn’t work. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function block(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.users.block(blockId.trim());
      setBlockId("");
      toast("Person blocked.");
    } catch (e) {
      setError(
        e instanceof ApiError ? e.message : "Could not block this person.",
      );
    } finally {
      setBusy(false);
    }
  }
  const toggle = (
    label: string,
    key: keyof typeof states,
    description: string,
  ) => (
    <div className="setting">
      <div>
        <strong>{label}</strong>
        <p>{description}</p>
      </div>
      <button
        className={`toggle${states[key] ? " on" : ""}`}
        role="switch"
        aria-checked={states[key]}
        aria-label={label}
        onClick={() => flip(key)}
      />
    </div>
  );
  return (
    <>
      <ProductNav />
      <main className="app-content">
        <div className="page-head">
          <div>
            <h1>Workspace settings</h1>
            <p>
              Manage your account, notifications, integrations, and security.
            </p>
          </div>
        </div>
        <div className="settings-grid">
          <nav
            className="stack"
            style={{ alignContent: "start", gap: 3 }}
            aria-label="Settings categories"
          >
            {tabs.map(([key, title]) => (
              <button
                key={key}
                className={`navlink${active === key ? " active" : ""}`}
                aria-pressed={active === key}
                onClick={() => {
                  setActive(key);
                  setError(null);
                  history.replaceState(null, "", "?tab=" + key);
                }}
              >
                {title}
              </button>
            ))}
          </nav>
          <section className="panel">
            <FieldError message={error} />
            {active === "general" ? (
              <>
                <h3>Personal information</h3>
                <div className="setting">
                  <div>
                    <strong>{user?.displayName || "Your profile"}</strong>
                    <p>{user?.email}</p>
                  </div>
                  <Link className="btn" href="/profile">
                    <User size={15} />
                    Edit profile
                  </Link>
                </div>
                <div className="setting">
                  <div>
                    <strong>Appearance</strong>
                    <p>
                      Choose light or dark. Your preference stays in sync across
                      tabs.
                    </p>
                  </div>
                  <ThemeToggle />
                </div>
                <div className="setting">
                  <div>
                    <strong>Learn the workspace</strong>
                    <p>
                      Short walkthroughs for planning, collaboration, and
                      delivery.
                    </p>
                  </div>
                  <Link className="btn" href="/tutorials">
                    View tutorials
                  </Link>
                </div>
              </>
            ) : active === "notifications" ? (
              <>
                <h3 className="row">
                  <Bell size={18} />
                  Your notification rhythm
                </h3>
                {toggle(
                  "Weekly pulse",
                  "weekly",
                  "Your preferred weekly summary rhythm on this device.",
                )}
                {toggle(
                  "Mentions and invites",
                  "mentions",
                  "Your preferred notification behavior on this device.",
                )}
                <div className="setting">
                  <div>
                    <strong>Your notifications</strong>
                    <p>Review project updates and mark them as read.</p>
                  </div>
                  <Link className="btn" href="/notifications">
                    Open notifications
                  </Link>
                </div>
              </>
            ) : active === "ai" ? (
              <>
                <h3 className="row">
                  <Sparkles size={18} />
                  AI assistance preferences
                </h3>
                {toggle(
                  "Avera assist",
                  "ai",
                  "Your preferred assistant setting on this device.",
                )}
                {toggle(
                  "Project memory",
                  "memory",
                  "Your preferred use of previous project context.",
                )}
                <div className="quiet-box" style={{ marginTop: 24 }}>
                  <h3>You stay in charge.</h3>
                  <p>
                    Review assistant suggestions before turning them into work.
                    Project-specific source access is managed within each
                    project.
                  </p>
                  <Link className="btn" href="/inbox?tab=assist">
                    Open engineering assist
                  </Link>
                </div>
              </>
            ) : active === "privacy" ? (
              <>
                <h3 className="row">
                  <ShieldCheck size={18} />
                  Privacy & safety
                </h3>
                <div className="setting">
                  <div>
                    <strong>Two-factor authentication</strong>
                    <p>
                      Add a second verification step with an authenticator app.
                    </p>
                  </div>
                  {!mfaUrl && (
                    <button className="btn" disabled={busy} onClick={enroll}>
                      {busy ? "Starting…" : "Set up"}
                    </button>
                  )}
                </div>
                {mfaMessage && (
                  <p className="form-notice" role="status">
                    {mfaMessage}
                  </p>
                )}
                {mfaUrl && (
                  <form onSubmit={confirm}>
                    <div className="field">
                      <label htmlFor="mfa-setup-address">
                        Authenticator setup address
                      </label>
                      <textarea
                        id="mfa-setup-address"
                        value={mfaUrl}
                        readOnly
                        rows={3}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="verify-mfa">
                        Six-digit verification code
                      </label>
                      <input
                        id="verify-mfa"
                        className="input"
                        value={mfaCode}
                        onChange={(e) => setMfaCode(e.target.value)}
                        required
                        pattern="[0-9]{6}"
                        inputMode="numeric"
                        maxLength={6}
                      />
                    </div>
                    <button
                      className="btn primary"
                      disabled={busy}
                      type="submit"
                    >
                      {busy ? "Verifying…" : "Verify code"}
                    </button>
                  </form>
                )}
                <form onSubmit={block} style={{ marginTop: 28 }}>
                  <div className="field">
                    <label htmlFor="block-person">
                      Block a person by user ID
                    </label>
                    <input
                      className="input"
                      id="block-person"
                      value={blockId}
                      onChange={(e) => setBlockId(e.target.value)}
                      required
                      placeholder="User ID"
                    />
                  </div>
                  <button
                    className="btn"
                    disabled={busy || !blockId.trim()}
                    type="submit"
                  >
                    Block person
                  </button>
                </form>
                <div className="setting">
                  <Link href="/privacy" className="text-link">
                    Read the privacy policy
                  </Link>
                </div>
              </>
            ) : (
              <>
                <h3>Connect the tools you work with.</h3>
                {[
                  [
                    "GitHub",
                    "Repositories, branches, pull requests, and code.",
                    "build",
                    Code2,
                  ],
                  [
                    "Figma",
                    "Design files and the thinking behind them.",
                    "design",
                    Palette,
                  ],
                ].map(([name, desc, tab, Icon]) => {
                  const Symbol = Icon as typeof Code2;
                  return (
                    <div className="setting" key={String(name)}>
                      <div className="row">
                        <span className="project-icon">
                          <Symbol size={22} />
                        </span>
                        <div>
                          <strong>{String(name)}</strong>
                          <p>{String(desc)}</p>
                        </div>
                      </div>
                      <Link className="btn" href={`/spaces?tab=${tab}`}>
                        Choose project
                      </Link>
                    </div>
                  );
                })}
                <p className="small" style={{ marginTop: 18 }}>
                  Connections belong to a project. Choose the project before
                  managing its integration.
                </p>
              </>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
