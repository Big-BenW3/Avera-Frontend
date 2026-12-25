"use client";
import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="dashboard">
      <div className="panel panel-spaced" role="alert">
        <div className="eyebrow-muted-tight mb-12">Avera</div>
        <h1 className="mono-title mb-12">Something went wrong</h1>
        <p className="muted-body mb-24">
          This page hit an unexpected problem. Try again, or head back to Discover and pick up where you left off.
        </p>
        <div className="row-8">
          <button type="button" className="btn btn-primary" onClick={reset}>
            Retry
          </button>
          <Link href="/discover" className="btn">
            Go to Discover
          </Link>
        </div>
      </div>
    </div>
  );
}
