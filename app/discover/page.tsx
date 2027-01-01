"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Check,
  Code2,
  Flag,
  Layers,
  MessageSquare,
  Plus,
} from "lucide-react";
import { useMe } from "@/lib/auth";
import { api } from "@/lib/api";
import { toSpace } from "@/lib/models";
import { ProductNav } from "@/components/ProductNav";
import { ProjectCard } from "@/components/ProjectCard";
import { TutorialBanner } from "@/components/TutorialBanner";
import { EmptyState } from "@/components/Modal";
import { SkeletonIdeaCard, SkeletonSpaceCard } from "@/components/Skeleton";
export default function DiscoverPage() {
  const { user } = useMe();
  const projects = useQuery({
    queryKey: ["overview", "projects"],
    queryFn: () => api.discover.following(),
    retry: 1,
  });
  const proposals = useQuery({
    queryKey: ["overview", "proposals"],
    queryFn: () => api.discover.ideas(),
    retry: 1,
  });
  const first = projects.data?.items[0];
  const activity = useQuery({
    queryKey: ["overview", "activity", first?.slug],
    queryFn: () => api.activity.list(first!.slug),
    enabled: !!first,
    retry: 1,
  });
  const calls = useQuery({
    queryKey: ["overview", "calls", first?.slug],
    queryFn: () => api.calls.list(first!.slug),
    enabled: !!first,
    retry: 1,
  });
  return (
    <>
      <ProductNav />
      <main className="app-content">
        <div className="page-head welcome">
          <div>
            <h1>
              Welcome back
              {user?.displayName ? ", " + user.displayName.split(" ")[0] : ""}.
            </h1>
            <p>Here’s what’s happening across your projects.</p>
          </div>
          <Link href="/spaces/create" className="btn primary">
            <Plus size={16} />
            New project
          </Link>
        </div>
        <div className="overview-stats">
          {[
            ["Projects", projects.data?.items.length, "/spaces"],
            ["Proposals", proposals.data?.items.length, "/ideas"],
            [
              "Project calls",
              first ? calls.data?.items.length : undefined,
              first
                ? "/inbox?tab=calls&space=" + encodeURIComponent(first.slug)
                : "/inbox?tab=calls",
            ],
          ].map(([label, count, url]) => (
            <Link key={label} href={String(url)}>
              <span>{label}</span>
              <strong>{count ?? "—"}</strong>
            </Link>
          ))}
        </div>
        <div className="main-grid">
          <div>
            <TutorialBanner />
            <div className="section-head">
              <h2>Your projects</h2>
              <Link className="text-link" href="/spaces">
                View projects
                <ArrowRight size={15} />
              </Link>
            </div>
            {projects.isError ? (
              <div className="data-error" role="alert">
                <p>Projects couldn&apos;t be loaded.</p>
                <button
                  className="btn btn-sm"
                  onClick={() => projects.refetch()}
                >
                  Try again
                </button>
              </div>
            ) : (
              <div className="project-rows">
                {projects.isLoading ? (
                  [0, 1, 2].map((i) => <SkeletonSpaceCard key={i} />)
                ) : projects.data?.items.length ? (
                  projects.data.items
                    .slice(0, 3)
                    .map((p) => <ProjectCard key={p.id} space={toSpace(p)} />)
                ) : (
                  <EmptyState
                    title="Give your next release a home."
                    hint="Create a project to bring your team, milestones, and tasks together."
                  />
                )}
              </div>
            )}
            <div className="section-head">
              <h2>Proposals for review</h2>
              <Link href="/ideas" className="text-link">
                Explore all
                <ArrowRight size={15} />
              </Link>
            </div>
            <div className="panel">
              {proposals.isLoading ? (
                <SkeletonIdeaCard />
              ) : proposals.isError ? (
                <div className="data-error" role="alert">
                  <p>Proposals are unavailable.</p>
                  <button
                    className="btn btn-sm"
                    onClick={() => proposals.refetch()}
                  >
                    Try again
                  </button>
                </div>
              ) : proposals.data?.items.length ? (
                [...proposals.data.items]
                  .sort(
                    (a, b) => (b.interestCount ?? 0) - (a.interestCount ?? 0),
                  )
                  .slice(0, 3)
                  .map((p) => (
                    <div className="idea-row" key={p.id}>
                      <span className="project-icon">
                        <Layers size={18} />
                      </span>
                      <Link href={`/ideas/${p.id}`} style={{ flex: 1 }}>
                        <span className="tag">{p.category}</span>
                        <h3>{p.title}</h3>
                        <p>{p.body.slice(0, 140)}</p>
                      </Link>
                      <span className="small">
                        {p.interestCount ?? 0} interested
                      </span>
                    </div>
                  ))
              ) : (
                <EmptyState
                  title="Start with a technical proposal."
                  hint="Describe a problem, outline an approach, and invite your team’s review."
                />
              )}
            </div>
            <div className="section-head">
              <h2>Engineering activity</h2>
              {first && (
                <Link
                  className="text-link"
                  href={`/spaces/${first.slug}?tab=activity`}
                >
                  All activity
                  <ArrowRight size={15} />
                </Link>
              )}
            </div>
            <div className="panel">
              {activity.data?.items?.length ? (
                activity.data.items.slice(0, 4).map((a) => (
                  <div className="activity" key={a.id}>
                    <span className="project-icon">
                      <Check size={17} />
                    </span>
                    <div>
                      <strong>{a.type.replace(/[._]/g, " ")}</strong>
                      <p>{a.entityType || "Project update"}</p>
                      <small>
                        {a.createdAt
                          ? new Date(a.createdAt).toLocaleString()
                          : "Recent activity"}
                      </small>
                    </div>
                  </div>
                ))
              ) : (
                <p className="small">
                  {activity.isError
                    ? "Recent activity couldn’t be loaded."
                    : "Updates from your projects will appear here as the team makes progress."}
                </p>
              )}
            </div>
          </div>
          <aside className="app-right-rail">
            <section className="rail-section">
              <div className="section-head" style={{ marginTop: 0 }}>
                <h3>Team schedule</h3>
                <Link className="text-link" href="/inbox?tab=calls">
                  View calls
                </Link>
              </div>
              {calls.data?.items.length ? (
                calls.data.items.slice(0, 3).map((c) => (
                  <div className="event" key={c.id}>
                    <span className="project-icon">
                      <UsersIcon />
                    </span>
                    <div>
                      <h4>{c.title}</h4>
                      <p>{c.status}</p>
                      <Link
                        className="text-link"
                        href={`/inbox?space=${first?.slug}&tab=calls`}
                      >
                        Open conversation
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <div className="panel">
                  <p className="small">
                    {calls.isError
                      ? "The team schedule couldn’t be loaded."
                      : "Keep project conversations connected to the work."}
                  </p>
                  <Link
                    href="/inbox?tab=calls"
                    className="text-link"
                    style={{ marginTop: 12 }}
                  >
                    Plan a conversation
                    <ArrowRight size={14} />
                  </Link>
                </div>
              )}
            </section>
          </aside>
        </div>
      </main>
    </>
  );
}
function UsersIcon() {
  return <MessageSquare size={18} />;
}
