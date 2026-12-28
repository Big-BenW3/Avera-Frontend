"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bookmark, Check, Plus, Send } from "lucide-react";
import { api } from "@/lib/api";
import { ProductNav } from "@/components/ProductNav";
import { EmptyState } from "@/components/Modal";
import { ReportButton } from "@/components/ReportButton";
import { toast } from "@/components/Toast";
export default function ProposalDetail() {
  const { id } = useParams<{ id: string }>(),
    { data, isLoading, isError, refetch } = useQuery({
      queryKey: ["proposal", id],
      queryFn: () => api.ideas.detail(id),
      retry: 1,
    });
  const saved = useQuery({
    queryKey: ["proposal", "bookmarks"],
    queryFn: () => api.discover.ideas(),
    retry: 1,
  });
  const [interested, setInterested] = useState(false),
    [draft, setDraft] = useState(""),
    [busy, setBusy] = useState(false);
  const bookmarked = !!saved.data?.bookmarkedIdeaIds.includes(id);
  async function bookmark() {
    if (busy) return;
    setBusy(true);
    try {
      if (bookmarked) await api.ideas.unbookmark(id);
      else await api.ideas.bookmark(id);
      await saved.refetch();
      toast(bookmarked ? "Proposal removed from saved." : "Proposal saved.");
    } catch (e) {
      toast(
        e instanceof Error ? e.message : "Could not save proposal.",
        "error",
      );
    } finally {
      setBusy(false);
    }
  }
  async function interest() {
    if (busy) return;
    setBusy(true);
    try {
      if (interested) await api.ideas.uninterest(id);
      else await api.ideas.interest(id);
      setInterested(!interested);
      await refetch();
    } catch (e) {
      toast(
        e instanceof Error ? e.message : "Could not update interest.",
        "error",
      );
    } finally {
      setBusy(false);
    }
  }
  async function comment(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim() || busy) return;
    setBusy(true);
    try {
      await api.ideas.comment(id, draft.trim());
      setDraft("");
      await refetch();
      toast("Comment added.");
    } catch (e) {
      toast(
        e instanceof Error ? e.message : "Could not post comment.",
        "error",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <ProductNav />
      <main className="app-content">
        <Link href="/ideas" className="app-link-back">
          ‹ Back to proposals
        </Link>
        {isLoading ? (
          <div className="panel" role="status">
            Loading proposal…
          </div>
        ) : isError || !data ? (
          <div className="panel">
            <EmptyState
              title="This proposal couldn’t be loaded."
              hint="Check your connection, or return to the proposal board."
            />
            <button className="btn" onClick={() => refetch()}>
              Try again
            </button>
          </div>
        ) : (
          <div className="main-grid">
            <article>
              <div className="panel">
                <span className="tag purple">{data.idea.category}</span>
                <h1 style={{ margin: "20px 0", maxWidth: 750 }}>
                  {data.idea.title}
                </h1>
                <p className="small">
                  Shared by {data.idea.authorUserId.slice(0, 8)}
                  {data.idea.createdAt
                    ? ` · ${new Date(data.idea.createdAt).toLocaleDateString()}`
                    : ""}
                </p>
                <p className="detail-body">{data.idea.body}</p>
                {data.idea.lookingFor && (
                  <>
                    <h3>Looking for contributors</h3>
                    <p style={{ margin: "12px 0 25px" }}>
                      {data.idea.lookingFor}
                    </p>
                  </>
                )}
                <div className="row wrap">
                  <button
                    className="btn primary"
                    onClick={interest}
                    disabled={busy}
                  >
                    {interested ? <Check size={16} /> : <Plus size={16} />}
                    {interested ? "Interest shared" : "I’m interested"}
                  </button>
                  <button
                    className={`btn${bookmarked ? " soft" : ""}`}
                    onClick={bookmark}
                    disabled={busy}
                  >
                    <Bookmark size={16} />
                    {bookmarked ? "Saved" : "Save proposal"}
                  </button>
                </div>
              </div>
              <div className="section-head">
                <h2>
                  The conversation{" "}
                  <span className="small">{data.comments.length}</span>
                </h2>
              </div>
              <div className="panel">
                {data.comments.length ? (
                  data.comments.map((c) => (
                    <div className="detail-comment" key={c.id}>
                      <strong className="small">
                        {c.authorUserId.slice(0, 8)}
                      </strong>
                      <p>{c.body}</p>
                      <small>
                        {c.createdAt
                          ? new Date(c.createdAt).toLocaleString()
                          : ""}
                      </small>
                    </div>
                  ))
                ) : (
                  <p className="small">
                    Add the first question or technical perspective.
                  </p>
                )}
                <form
                  className="composer"
                  style={{ padding: "20px 0 0", marginTop: 15 }}
                  onSubmit={comment}
                >
                  <input
                    aria-label="Your comment"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    required
                    maxLength={3000}
                    placeholder="Add a thought to the conversation…"
                  />
                  <button
                    className="btn primary"
                    disabled={busy || !draft.trim()}
                    type="submit"
                  >
                    <Send size={15} />
                    Post
                  </button>
                </form>
              </div>
            </article>
            <aside className="stack" style={{ alignContent: "start" }}>
              <div className="panel">
                <h3>{data.idea.interestCount ?? 0} people interested</h3>
                <p className="small" style={{ marginTop: 13 }}>
                  Review the problem, discuss the approach, and find your next
                  contribution.
                </p>
              </div>
              <div className="quiet-box">
                <h3>Ready to scope the work?</h3>
                <p>
                  Give the proposal a project for planning, people, and
                  progress.
                </p>
                <Link className="btn primary" href="/spaces/create">
                  <Plus size={15} />
                  Create a project
                </Link>
              </div>
              <ReportButton entityType="idea" entityId={id} />
            </aside>
          </div>
        )}
      </main>
    </>
  );
}
