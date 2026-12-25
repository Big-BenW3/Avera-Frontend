import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AveraLogo } from "@/components/AuthCard";
import ThemeToggle from "@/components/ThemeToggle";
import { AnimateIn } from "@/components/Animations";

export const metadata: Metadata = {
  title: "Terms of Service: Avera",
  description: "The terms that govern your use of Avera, written in plain language.",
};

const LAST_UPDATED = "25 December 2026";
// Set this to a monitored address before launch; the contact section renders only when it is set.
const CONTACT_EMAIL: string | null = null;

const SECTIONS: { id: string; title: string; body: React.ReactNode }[] = [
  {
    id: "service",
    title: "The service",
    body: (
      <>
        <p>Avera is a workspace for engineering teams. Spaces hold goals, roadmaps, tasks, planning notes, files, code connections, chat, and calls in one place, and ideas can grow into Spaces when a team forms around them.</p>
        <p>Avera is currently in beta. Features may change, move, or be removed while the product is being finished, and there is no service level commitment during beta.</p>
      </>
    ),
  },
  {
    id: "account",
    title: "Your account",
    body: (
      <>
        <ul>
          <li>You must be at least 16 years old to use Avera.</li>
          <li>Keep your password secret and choose a strong, unique one. Avera stores only an Argon2id hash of it. Two-factor authentication is available in Settings and we recommend turning it on.</li>
          <li>You are responsible for activity on your account. Tell us promptly if you believe someone else has gained access.</li>
          <li>Be honest when you sign up. One account per person, no impersonation.</li>
        </ul>
      </>
    ),
  },
  {
    id: "content",
    title: "Your content and your code",
    body: (
      <>
        <p>You own the content and code you create in Avera or connect to it. We do not claim ownership of your work.</p>
        <p>To run the service, you grant Avera a limited license to store, display, transmit, and process your content solely to operate the features you use: hosting it in your Space, showing it to the people you share it with, reading and writing repository files on GitHub when you ask us to, and sending enabled Space content to our AI provider when you run AI assist.</p>
        <p>Commits you make through the in-Space editor are made to your GitHub repository under your token and its permissions, and are attributed according to GitHub rules. You are responsible for having the rights to any repository, file, or design link you connect.</p>
        <p>We do not use your content for advertising, and we do not train shared models on your private Spaces.</p>
      </>
    ),
  },
  {
    id: "use",
    title: "Acceptable use",
    body: (
      <>
        <p>Do not use Avera to harass, threaten, or impersonate people, to spam, or to post unlawful content. Do not try to access Spaces you do not belong to, probe or break our security, abuse the API, or interfere with the service for other teams.</p>
        <p>If you find content that breaks these terms, use the Report action in the product so we can review it.</p>
      </>
    ),
  },
  {
    id: "integrations",
    title: "GitHub and other integrations",
    body: (
      <>
        <p>Integrations are optional. When you connect GitHub, Avera stores the repository identifier, the branch you choose, and your access token encrypted on the server. The token is used only to read repository files and to create commits you trigger, and it is never shown in the browser or shared with other members.</p>
        <p>Your use of GitHub remains governed by GitHub terms as well as these. We are not responsible for the availability or behavior of third party services. You can disconnect a repository at any time in the Space Build tab, which deletes the stored connection and token from Avera. Revoking the token in your GitHub settings stops it immediately on the GitHub side.</p>
      </>
    ),
  },
  {
    id: "ai",
    title: "AI assist",
    body: (
      <>
        <p>AI assist answers from the sources enabled for a Space, such as its roadmap, tasks, activity, design links, and build information. Chat and direct messages are never included. Our <Link href="/privacy">Privacy Policy</Link> explains exactly what is sent when you run it.</p>
        <p>AI output can be wrong or incomplete. Check important decisions, code, and numbers before you rely on them. AI output is not professional advice.</p>
      </>
    ),
  },
  {
    id: "termination",
    title: "Suspension and termination",
    body: (
      <>
        <p>We may suspend or remove accounts that violate these terms or threaten the security of the service. Where practical, we will tell you why.</p>
        <p>You can stop using Avera at any time, and you can ask us to correct, export, or delete your account and its data as described in the Privacy Policy.</p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: <p>If we change these terms in a way that matters, we will update the date at the top and, for significant changes, tell you in the product before they take effect.</p>,
  },
  {
    id: "liability",
    title: "Warranties and liability",
    body: (
      <>
        <p>During beta, Avera is provided as is, without warranties of any kind, to the extent permitted by law. Nothing in these terms limits liability that cannot be limited under applicable law.</p>
        <p>Read the <Link href="/privacy">Privacy Policy</Link> alongside these terms, because it carries the details on data, cookies, and your controls.</p>
      </>
    ),
  },
];

export default function TermsPage() {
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
            <h1>Terms of Service</h1>
            <p className="legal-meta">Last updated {LAST_UPDATED}</p>
            <p className="legal-lede">
              The short version: your work stays yours, treat other teams the way you want to be
              treated, and use a strong password. The details follow.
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
                <p>Questions about these terms: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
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
            <Link href="/privacy">Privacy</Link>
            <Link href="/login">Sign in</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
