import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="not-found">
      <div>
        <div className="not-found-code">404</div>
        <h1 className="not-found-title">This page wandered off.</h1>
        <p className="not-found-body">
          The link may have changed.
          <br />
          Return to Avera to find your projects and proposals.
        </p>
        <Link href="/" className="btn btn-primary btn-large">
          <ArrowLeft size={14} /> Back to Avera
        </Link>
      </div>
    </div>
  );
}
