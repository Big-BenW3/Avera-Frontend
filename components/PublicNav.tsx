import Link from "next/link";
import { AveraLogo } from "./AuthCard";
export function PublicNav() {
  return (
    <header className="public-nav">
      <div className="public-nav-inner">
        <Link href="/" aria-label="Avera home">
          <AveraLogo />
        </Link>
        <nav className="nav-sections" aria-label="Page sections">
          <Link href="/#how">How it works</Link>
          <Link href="/tutorials">Tutorials</Link>
          <Link href="/#faq">FAQ</Link>
        </nav>
        <div className="nav-actions">
          <Link className="btn plain" href="/login">
            Sign in
          </Link>
          <Link className="btn primary" href="/signup">
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}
