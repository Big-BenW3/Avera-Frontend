"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Plus } from "lucide-react";
import { RequireAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { toSpace } from "@/lib/models";
import { ProductNav } from "@/components/ProductNav";
import { ProjectCard } from "@/components/ProjectCard";
import { EmptyState } from "@/components/Modal";
import { SkeletonSpaceCard } from "@/components/Skeleton";
function Projects() {
  const search = useSearchParams(),
    [tab, setTab] = useState("yours"),
    { data, isLoading, isError, refetch } = useQuery({
      queryKey: ["projects", tab],
      queryFn: () =>
        tab === "yours" ? api.discover.following() : api.discover.spaces(),
      retry: 1,
    });
  const desired = search.get("tab") || undefined;
  return (
    <>
      <ProductNav />
      <main className="app-content">
        <div className="page-head">
          <div>
            <h1>
              {desired === "build"
                ? "Code"
                : desired === "tasks"
                  ? "Sprint boards"
                  : "Projects"}
            </h1>
            <p>
              {desired === "build"
                ? "Choose a project to open its repository."
                : desired === "tasks"
                  ? "Choose a project to open its board."
                  : "Your team’s shared work."}
            </p>
          </div>
          <Link href="/spaces/create" className="btn primary">
            <Plus size={16} />
            Create project
          </Link>
        </div>
        <div className="app-tab-row" role="tablist" aria-label="Projects">
          {[
            ["yours", "Your projects"],
            ["explore", "Explore projects"],
          ].map(([k, t]) => (
            <button
              key={k}
              role="tab"
              aria-selected={tab === k}
              className={tab === k ? "active" : ""}
              onClick={() => setTab(k)}
            >
              {t}
            </button>
          ))}
        </div>
        {isError ? (
          <div className="data-error" role="alert">
            <p>
              Projects couldn&apos;t be loaded. Check your connection and try
              again.
            </p>
            <button className="btn" onClick={() => refetch()}>
              Try again
            </button>
          </div>
        ) : null}
        <div className="grid">
          {isLoading ? (
            [0, 1, 2].map((i) => <SkeletonSpaceCard key={i} />)
          ) : data?.items.length ? (
            data.items.map((s) => (
              <ProjectCard key={s.id} space={toSpace(s)} tab={desired} />
            ))
          ) : !isError ? (
            <EmptyState
              title={
                tab === "yours"
                  ? "Give your next project a home."
                  : "No public projects yet."
              }
              hint={
                tab === "yours"
                  ? "Create a project, define the objective, and invite your team."
                  : "New public projects will appear here when they are shared."
              }
            />
          ) : null}
        </div>
      </main>
    </>
  );
}
export default function Page() {
  return (
    <RequireAuth>
      <Suspense
        fallback={<div className="route-loading">Loading projects…</div>}
      >
        <Projects />
      </Suspense>
    </RequireAuth>
  );
}
