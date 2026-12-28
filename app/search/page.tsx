"use client";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { RequireAuth } from "@/lib/auth";
import { ProductNav } from "@/components/ProductNav";
import { EmptyState } from "@/components/Modal";
function SearchResults() {
  const q = useSearchParams().get("q")?.trim() || "",
    { data, isLoading, isError, refetch } = useQuery({
      queryKey: ["search", q],
      queryFn: () => api.discover.search(q),
      enabled: !!q,
      retry: 1,
    });
  return (
    <>
      <ProductNav />
      <main className="app-content">
        <div className="page-head">
          <div>
            <h1>Workspace search</h1>
            <p>
              {q
                ? `Results for “${q}”`
                : "Search for a proposal, project, or person from the toolbar."}
            </p>
          </div>
        </div>
        {isLoading ? (
          <div className="panel" role="status">
            Searching the workspace…
          </div>
        ) : isError ? (
          <div className="data-error" role="alert">
            <p>Search is unavailable. Please try again.</p>
            <button className="btn" onClick={() => refetch()}>
              Try again
            </button>
          </div>
        ) : (
          <div className="panel">
            {data?.items.length ? (
              data.items.map((r) => (
                <Link
                  className="search-result"
                  key={`${r.kind}-${r.id}`}
                  href={
                    r.kind.includes("idea")
                      ? `/ideas/${r.id}`
                      : r.kind.includes("space")
                        ? "/spaces"
                        : "/discover"
                  }
                >
                  <div>
                    <span className="tag purple">{r.kind}</span>
                    <h3>{r.name}</h3>
                    <p>{r.detail}</p>
                  </div>
                  <ArrowRight size={18} />
                </Link>
              ))
            ) : (
              <EmptyState
                title={q ? "No results found." : "Find the context you need."}
                hint={
                  q
                    ? "Try a project name, proposal topic, or teammate."
                    : "Enter a search in the toolbar to get started."
                }
              />
            )}
          </div>
        )}
      </main>
    </>
  );
}
export default function Page() {
  return (
    <RequireAuth>
      <Suspense fallback={<div className="route-loading">Loading search…</div>}>
        <SearchResults />
      </Suspense>
    </RequireAuth>
  );
}
