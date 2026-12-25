import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AveraLogo } from "@/components/AuthCard";
import ThemeToggle from "@/components/ThemeToggle";
import { AnimateIn } from "@/components/Animations";

export const metadata: Metadata = {
  title: "Privacy Policy: Avera",
  description: "What Avera collects, why it is collected, and the controls you have over it.",
};

const LAST_UPDATED = "25 December 2026";
// Set this to a monitored address before launch; the contact section renders only when it is set.
const CONTACT_EMAIL: string | null = null;

const SECTIONS: { id: string; title: string; body: React.ReactNode }[] = [
  {
    id: "collect",
    title: "What we collect",
    body: (
      <>
        <p>We collect only what the product needs to work.</p>
        <ul>
          <li><strong>Account details:</strong> your name, email address, and a password stored as an Argon2id hash. We never store your password in plain text.</li>
          <li><strong>Security data:</strong> if you enable two-factor authentication, the TOTP secret that backs it, plus the sessions signed in to your account.</li>
          <li><strong>Workspace content:</strong> the Spaces you create or join, including tasks, roadmap items, planning notes, ideas, chat messages, and linked design files or repositories.</li>
          <li><strong>GitHub connection details:</strong> when you connect a repository, the owner and repo name, the branch you chose, and an optional access token. Tokens are encrypted on the server, never stored in plain text, and never returned to the browser.</li>
          <li><strong>Activity and notifications:</strong> events inside your Spaces (such as task changes and invitations) so teammates can follow progress.</li>
          <li><strong>Invitations:</strong> the email addresses you invite to a Space.</li>
        </ul>
      </>
    ),
  },
  {
    id: "use",
    title: "How we use it",
    body: (
      <>
        <p>We use your information to run Avera: to sign you in, show you the Spaces you belong to, deliver messages and notifications, keep your account secure, and fix problems.</p>
        <p>We do not sell your personal data, and we do not use your workspace content for advertising.</p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and local storage",
    body: (
      <>
        <p>Avera uses a secure session cookie to keep you signed in. It is strictly necessary, so the app cannot work without it.</p>
        <p>Your theme choice (light or dark) is saved in your browser&apos;s local storage as <code>avera-theme</code>. It never leaves your device.</p>
        <p>We do not use advertising or cross-site tracking cookies.</p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Who can see your content",
    body: (
      <>
        <p>Members of a Space can see that Space&apos;s content. Public Spaces are visible to anyone, including people who are not signed in. Private Spaces are visible only to invited members. Your profile name may be shown to other members and in Discover.</p>
        <p>Real-time audio and video calls are relayed through LiveKit. If you connect GitHub or Figma, Avera stores the links and connection details you add. Repository files are read from GitHub when you browse them in a Space, and commits are created on GitHub only when you save an edit yourself.</p>
      </>
    ),
  },
  {
    id: "security",
    title: "How we protect it",
    body: (
      <>
        <p>Passwords are hashed with Argon2id, sessions use secure cookies, access inside a Space is controlled by roles, and two-factor authentication is available in Settings. GitHub access tokens are encrypted with AES-256 on the server before storage, and GitHub webhook signatures are verified before anything is accepted. No system is perfectly secure, so we also encourage a strong, unique password and turning on two-factor authentication.</p>
      </>
    ),
  },
  {
    id: "choices",
    title: "Your choices",
    body: (
      <>
        <p>You can update your details and notification preferences, manage two-factor authentication, and review your sessions in <Link href="/settings">Settings</Link>. You can leave a Space at any time.</p>
        <p>You can ask us to correct, export, or delete your account and the personal data tied to it. We keep your data for as long as your account exists, and remove it when you delete the account, except where we are required to keep it by law.</p>
      </>
    ),
  },
  {
    id: "github",
    title: "GitHub and code in your Space",
    body: (
      <>
        <p>When you connect a GitHub repository to a Space, Avera stores the repository identifier (owner and name), the branch you selected, and, if you supplied one, your access token encrypted on the server. The token is never sent back to the browser, never shown to other members, and is used only to read repository files and to create commits you trigger from the in-Space editor.</p>
        <p>Files you open and commits you save go through the GitHub API under your token and its permissions. Commits appear on GitHub attributed according to GitHub rules. Disconnecting a repository in the Build tab deletes the stored connection and token from Avera. You can also revoke the token at any time in your GitHub settings.</p>
        <p>Use a token scoped to the one repository, with only the Contents permissions the feature needs: read access to browse, read and write access to commit edits. Never paste a token with broader access than the job requires.</p>
      </>
    ),
  },
  {
    id: "ai",
    title: "AI assist",
    body: (
      <>
        <p>AI assist runs only when someone in a Space asks a question or requests a breakdown. The request is answered from the sources enabled for that Space, which can include its roadmap, tasks, activity, design links, and build information. Chat messages and direct messages are never included, and that exclusion is enforced in the Space AI settings.</p>
        <p>To generate an answer, the enabled content is sent to our model provider (NVIDIA NIM) over an encrypted connection. The question, the answer, and its citations are stored in the Space so teammates can review them. AI output can be inaccurate, so check important decisions before you rely on it.</p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: <p>Avera is built for engineering teams and is not directed at children under 16. If you believe a child has created an account, tell us and we will remove it.</p>,
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: <p>If we change this policy in a way that matters, we will update the date at the top and, for significant changes, tell you in the product.</p>,
  },
];

export default function PrivacyPage() {
  return (
    <>
      <nav className="nav">
        <Link href="/" className="nav-logo" aria-label="Avera home">
          <AveraLogo size={18} />
        </Link>
        <div aria-hidden="true" />
        <div className="nav-actions">
          <ThemeToggle />
          <Link href="/" className="btn btn-ghost btn-sm">
            <ArrowLeft size={14} /> Back to home
          </Link>
        </div>
      </nav>

      <main className="legal container">
        <AnimateIn>
          <header className="legal-head">
            <div className="section-kicker mb-12">Legal</div>
            <h1>Privacy Policy</h1>
            <p className="legal-meta">Last updated {LAST_UPDATED}</p>
            <p className="legal-lede">
              Avera is a workspace for engineering teams. This page explains what we collect, why, and the
              controls you have, in plain language.
            </p>
          </header>
        </AnimateIn>

        <div className="legal-layout">
          <nav className="legal-toc" aria-label="On this page">
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`}>{s.title}</a>
            ))}
            {CONTACT_EMAIL ? <a href="#contact">Contact</a> : null}
          </nav>

          <div className="legal-body">
            {SECTIONS.map((s, i) => (
              <AnimateIn key={s.id} delay={0.03 * Math.min(i, 4)}>
                <section id={s.id} className="legal-section">
                  <h2>{s.title}</h2>
                  {s.body}
                </section>
              </AnimateIn>
            ))}
            {CONTACT_EMAIL ? (
              <section id="contact" className="legal-section">
                <h2>Contact</h2>
                <p>Questions or requests about your data: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
              </section>
            ) : null}
          </div>
        </div>
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-left">&copy; 2026 Avera. Engineered for builders.</div>
          <div className="footer-links">
            <Link href="/">Home</Link>
            <Link href="/login">Sign in</Link>
            <Link href="/signup">Sign up</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
