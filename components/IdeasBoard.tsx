"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Bookmark, Search, Plus, Sparkles, MessageCircle } from "lucide-react";
import { api } from "@/lib/api";
import { toIdea, type Idea } from "@/lib/models";
import { AnimateIn } from "@/components/Animations";
import { ProductNav } from "@/components/ProductNav";
import { SkeletonIdeaCard } from "@/components/Skeleton";
import { Modal, EmptyState, FieldError } from "@/components/Modal";
import { toast } from "@/components/Toast";

const CATEGORIES = [
  "All",
  "Developer Tools",
  "AI & Machine Learning",
  "Infrastructure",
  "Fintech & Web3",
  "Open Source",
  "Security",
  "SaaS",
];

export default function IdeasBoard({
  savedOnly = false,
}: {
  savedOnly?: boolean;
}) {
  return (
    <Suspense fallback={<IdeasFallback />}>
      <IdeasInner savedOnly={savedOnly} />
    </Suspense>
  );
}

function IdeasFallback() {
  return (
    <>
      <ProductNav />
      <div className="dashboard">
        <p style={{ padding: 24, fontFamily: "var(--font-mono)" }}>
          Loading architecture ideas…
        </p>
      </div>
    </>
  );
}

function IdeasInner({ savedOnly }: { savedOnly: boolean }) {
  const search = useSearchParams();
  const [loadError, setLoadError] = useState(false);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(search.get("q") ?? "");
  const [category, setCategory] = useState("All");
  const [composing, setComposing] = useState(search.get("compose") === "1");

  async function load(cat: string) {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await api.discover.ideas(cat === "All" ? undefined : cat);
      setIdeas(
        res.items.map((i) => ({
          ...toIdea(i),
          bookmarked: (res.bookmarkedIdeaIds ?? []).includes(i.id),
        })),
      );
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(category);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const visible = savedOnly ? ideas.filter((i) => i.bookmarked) : ideas;
    if (!term) return visible;
    return visible.filter(
      (idea) =>
        idea.title.toLowerCase().includes(term) ||
        idea.summary.toLowerCase().includes(term) ||
        idea.category.toLowerCase().includes(term),
    );
  }, [ideas, query, savedOnly]);

  async function handleCreate(input: {
    title: string;
    body: string;
    category: string;
    lookingFor?: string;
  }) {
    try {
      await api.ideas.create(input);
      toast("Proposal shared.");
      setComposing(false);
      load(category);
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Could not post that idea.",
        "error",
      );
    }
  }

  return (
    <>
      <ProductNav />

      <div className="dashboard">
        <AnimateIn>
          <div className="dashboard-header dashboard-header-row">
            <div>
              <div className="eyebrow">Ideas</div>
              <h1 className="dashboard-title">
                {savedOnly ? "Saved proposals" : "Technical proposals"}
              </h1>
              <p className="dashboard-subtitle">
                {savedOnly
                  ? "Proposals you’re tracking for future development."
                  : "Review requirements, discuss approaches, and identify your next project."}
              </p>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => setComposing(true)}
            >
              <Plus size={16} /> New proposal
            </button>
          </div>
        </AnimateIn>

        <AnimateIn delay={0.05}>
          <div className="filter-row-wide">
            <label className="filter-search">
              <Search size={15} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ideas…"
                aria-label="Search ideas"
              />
            </label>
          </div>
        </AnimateIn>

        <AnimateIn delay={0.08}>
          <div className="filter-row" style={{ marginBottom: 20 }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`chip${category === cat ? " active" : ""}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </AnimateIn>

        {loadError && (
          <div className="data-error" role="alert">
            <p>
              Proposals couldn’t be loaded. Check your connection and try again.
            </p>
            <button className="btn" onClick={() => load(category)}>
              Try again
            </button>
          </div>
        )}
        <div className="ideas-grid">
          {loading ? (
            <>
              <SkeletonIdeaCard />
              <SkeletonIdeaCard />
              <SkeletonIdeaCard />
              <SkeletonIdeaCard />
            </>
          ) : loadError ? null : filtered.length === 0 ? (
            <EmptyState
              title={
                query
                  ? `No proposals match “${query}”`
                  : savedOnly
                    ? "No saved proposals yet."
                    : "No proposals here yet."
              }
              hint={
                savedOnly
                  ? "Save a proposal from the board and it will appear here."
                  : "Try another search, or share your team’s first proposal."
              }
            />
          ) : (
            filtered.map((idea, i) => (
              <AnimateIn key={idea.id} delay={0.05 * Math.min(i, 8)}>
                <article className="idea-card">
                  <div className="idea-card-spaced status-chips">
                    <span className="idea-card-tag">{idea.category}</span>
                    <button
                      className="btn btn-ghost btn-icon"
                      aria-label={
                        idea.bookmarked
                          ? "Remove saved proposal"
                          : "Save proposal"
                      }
                      onClick={async () => {
                        try {
                          if (idea.bookmarked)
                            await api.ideas.unbookmark(idea.id);
                          else await api.ideas.bookmark(idea.id);
                          setIdeas((prev) =>
                            prev.map((i) =>
                              i.id === idea.id
                                ? { ...i, bookmarked: !i.bookmarked }
                                : i,
                            ),
                          );
                          toast(
                            idea.bookmarked
                              ? "Removed from saved."
                              : "Proposal saved.",
                          );
                        } catch (e) {
                          toast(
                            e instanceof Error
                              ? e.message
                              : "Could not save proposal.",
                            "error",
                          );
                        }
                      }}
                    >
                      <Bookmark
                        size={16}
                        fill={idea.bookmarked ? "currentColor" : "none"}
                      />
                    </button>
                    <span
                      className={
                        idea.stage === "building"
                          ? "status-chip status-chip-green"
                          : "status-chip status-chip-orange"
                      }
                    >
                      {idea.stage}
                    </span>
                  </div>
                  <h3 className="idea-card-title">
                    <Link href={`/ideas/${idea.id}`}>{idea.title}</Link>
                  </h3>
                  <p className="idea-card-desc">{idea.summary}</p>
                  <div className="idea-card-meta">
                    <span>
                      <Sparkles size={13} /> {idea.interestCount} interested
                    </span>
                    <span>
                      <MessageCircle size={13} /> {idea.commentCount}
                    </span>
                  </div>
                </article>
              </AnimateIn>
            ))
          )}
        </div>
      </div>

      {composing && (
        <ComposeIdea
          onClose={() => setComposing(false)}
          onSubmit={handleCreate}
        />
      )}
    </>
  );
}

function ComposeIdea({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (input: {
    title: string;
    body: string;
    category: string;
    lookingFor?: string;
  }) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState(CATEGORIES[1] ?? "Other");
  const [lookingFor, setLookingFor] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (title.trim().length < 4)
      return setError("Give your idea a short, clear title.");
    if (body.trim().length < 12)
      return setError("Add a little more detail so people get it.");
    setError(null);
    setBusy(true);
    try {
      await onSubmit({
        title: title.trim(),
        body: body.trim(),
        category,
        lookingFor: lookingFor.trim() || undefined,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title="Share an idea" onClose={onClose}>
      <form className="compose-panel" onSubmit={submit}>
        <div className="field">
          <label className="compose-label" htmlFor="idea-title">
            Title
          </label>
          <input
            id="idea-title"
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="One line that makes people lean in"
            maxLength={80}
          />
        </div>

        <div className="field">
          <label className="compose-label" htmlFor="idea-body">
            The idea
          </label>
          <textarea
            id="idea-body"
            className="input compose-textarea"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="What is it, who is it for, and why now?"
          />
        </div>

        <div className="field">
          <label className="compose-label" htmlFor="idea-category">
            Category
          </label>
          <select
            id="idea-category"
            className="input"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.filter((c) => c !== "All").map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label className="compose-label" htmlFor="idea-looking">
            Looking for{" "}
            <span style={{ color: "var(--dust-light)", fontWeight: 400 }}>
              (optional)
            </span>
          </label>
          <input
            id="idea-looking"
            className="input"
            value={lookingFor}
            onChange={(e) => setLookingFor(e.target.value)}
            placeholder="e.g. a designer who cares about accessibility"
          />
        </div>

        <FieldError message={error} />

        <div
          className="row-12"
          style={{ justifyContent: "flex-end", marginTop: 4 }}
        >
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn" disabled={busy}>
            {busy ? "Sharing…" : "Share idea"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
