"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Send, Phone, Bot, ArrowRight } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useMe } from "@/lib/auth";
import { useSpaceRealtime } from "@/lib/realtime";
import { toChatMessage, type ChatMessage } from "@/lib/models";
import { AnimateIn } from "@/components/Animations";
import { ProductNav } from "@/components/ProductNav";
import { EmptyState, FieldError } from "@/components/Modal";

const AI_KINDS = [
  "planning_interview",
  "proposal",
  "summary",
  "task_breakdown",
  "memory_question",
] as const;

export default function InboxPage() {
  return (
    <Suspense fallback={<p style={{ padding: 24 }}>Loading inbox…</p>}>
      <InboxInner />
    </Suspense>
  );
}

function InboxInner() {
  const router = useRouter();
  const { user } = useMe();
  const search = useSearchParams();
  const [slug, setSlug] = useState(search.get("space") ?? "");
  const [rooms, setRooms] = useState<Array<{ slug: string; name: string }>>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [sendBusy, setSendBusy] = useState(false);
  const [activeTab, setActiveTab] = useState(
    ["messages", "calls", "assist"].includes(search.get("tab") || "")
      ? search.get("tab")!
      : "messages",
  );
  const [callMessage, setCallMessage] = useState("");
  const [chatError, setChatError] = useState<string | null>(null);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiKind, setAiKind] = useState<(typeof AI_KINDS)[number]>("summary");
  const [aiReply, setAiReply] = useState(
    "I'm here to help the team make the next useful thing easier to see.",
  );
  const [calls, setCalls] = useState<
    Array<{ id: string; title: string; status: string }>
  >([]);
  const [callTitle, setCallTitle] = useState("");
  const [dmRequests, setDmRequests] = useState<
    Array<{ id: string; senderUserId: string; body: string; status: string }>
  >([]);

  // This page loads chat, calls and DM requests with direct API calls in effects
  // (no TanStack Query keys to invalidate), so a realtime event refreshes the
  // route and refetches those same resources. Signed-out users pass null.
  useSpaceRealtime(user && slug ? slug : null, (event) => {
    const type =
      event && typeof event === "object" && "type" in event
        ? String((event as { type: unknown }).type ?? "")
        : "";
    if (type === "realtime.connected" || type === "realtime.error") return;
    const relevant = [
      "conversation.message_created",
      "notification.created",
      "call.changed",
      "space.activity",
    ];
    if (type && !relevant.includes(type)) return;
    router.refresh();
    if (!slug) return;
    api.chat
      .history(slug)
      .then(({ items }) =>
        setMessages(items.map((m) => toChatMessage(m, user?.id))),
      )
      .catch(() => {});
    api.calls
      .list(slug)
      .then(({ items }) => setCalls(items))
      .catch(() => {});
    api.chat
      .dmRequests()
      .then(({ items }) => setDmRequests(items))
      .catch(() => {});
  });

  useEffect(() => {
    if (!slug) return;
    api.chat
      .history(slug)
      .then(({ items }) =>
        setMessages(items.map((m) => toChatMessage(m, user?.id))),
      )
      .catch(() => {});
    api.calls
      .list(slug)
      .then(({ items }) => setCalls(items))
      .catch(() => {});
  }, [slug]);

  useEffect(() => {
    api.chat
      .dmRequests()
      .then(({ items }) => setDmRequests(items))
      .catch(() => {});
    // Space picker: following first, then discover, deduped by slug.
    Promise.allSettled([api.discover.following(), api.discover.spaces()]).then(
      ([f, s]) => {
        const seen = new Set<string>();
        const list: Array<{ slug: string; name: string }> = [];
        const push = (items: Array<{ slug: string; name: string }>) => {
          for (const sp of items ?? []) {
            if (sp?.slug && !seen.has(sp.slug)) {
              seen.add(sp.slug);
              list.push({ slug: sp.slug, name: sp.name });
            }
          }
        };
        if (f.status === "fulfilled")
          push(f.value.items as Array<{ slug: string; name: string }>);
        if (s.status === "fulfilled")
          push(s.value.items as Array<{ slug: string; name: string }>);
        setRooms(list);
        if (!search.get("space") && list.length > 0) setSlug(list[0].slug);
      },
    );
  }, []);

  async function send() {
    if (!draft.trim() || !slug || sendBusy) return;
    setSendBusy(true);
    setChatError(null);
    try {
      const { message } = await api.chat.send(slug, draft.trim());
      setMessages((previous) => [
        ...previous,
        toChatMessage(message, user?.id),
      ]);
      setDraft("");
    } catch (e) {
      setChatError(
        e instanceof ApiError ? e.message : "Could not send this message.",
      );
    } finally {
      setSendBusy(false);
    }
  }

  async function askAi() {
    if (!aiPrompt.trim() || !slug) return;
    setAiReply("Thinking with the team...");
    try {
      const { run } = await api.ai.run(slug, {
        kind: aiKind,
        prompt: aiPrompt.trim(),
      });
      setAiReply(
        `Run queued (${run.status}). Refresh the Space AI history for the result.`,
      );
    } catch (e) {
      setAiReply(
        e instanceof ApiError
          ? e.message
          : "Could not request assistance. Check your connection and try again.",
      );
    }
    setAiPrompt("");
  }

  async function scheduleCall() {
    if (!callTitle.trim() || !slug) return;
    try {
      const { call } = await api.calls.create(slug, {
        title: callTitle.trim(),
      });
      setCalls([...calls, call]);
      setCallTitle("");
    } catch (e) {
      setChatError(
        e instanceof Error ? e.message : "Could not schedule this call.",
      );
    }
  }

  async function joinCall(callId: string) {
    try {
      const { serverUrl } = await api.calls.join(callId);
      setCallMessage(
        `Your call connection is ready for ${serverUrl}. A LiveKit-compatible call client is required to connect audio and video.`,
      );
    } catch (e) {
      setChatError(
        e instanceof Error ? e.message : "Could not join this call.",
      );
    }
  }
  async function reviewRequest(id: string, status: "accepted" | "declined") {
    try {
      await api.chat.reviewDm(id, status);
      setDmRequests((previous) =>
        previous.map((r) => (r.id === id ? { ...r, status } : r)),
      );
    } catch (e) {
      setChatError(
        e instanceof Error ? e.message : "Could not update this request.",
      );
    }
  }

  return (
    <>
      <ProductNav />
      <main className="app-content">
        <div className="page-head">
          <div>
            <h1>Team communication</h1>
            <p>Project discussions, calls, and engineering support.</p>
          </div>
          <div className="field" style={{ margin: 0 }}>
            <label htmlFor="space-room">Project room</label>
            <select
              id="space-room"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            >
              <option value="">Choose a project…</option>
              {rooms.map((r) => (
                <option value={r.slug} key={r.slug}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="app-tab-row" role="tablist" aria-label="Inbox sections">
          {[
            ["messages", "Messages"],
            ["calls", "Calls"],
            ["assist", "Engineering assist"],
          ].map(([key, title]) => (
            <button
              role="tab"
              aria-selected={activeTab === key}
              className={activeTab === key ? "active" : ""}
              key={key}
              onClick={() => {
                setActiveTab(key);
                history.replaceState(
                  null,
                  "",
                  `?${new URLSearchParams({ ...(slug ? { space: slug } : {}), tab: key })}`,
                );
              }}
            >
              {title}
            </button>
          ))}
        </div>
        <FieldError message={chatError} />
        {!slug ? (
          <div className="panel">
            <EmptyState
              title="Choose a project to start."
              hint="Select one of your project rooms to see its messages, calls, and engineering assistance."
            />
          </div>
        ) : activeTab === "messages" ? (
          <div className="chat-layout">
            <aside className="chat-list">
              <h3>Project rooms</h3>
              {rooms.map((r, i) => (
                <button
                  className={`conversation${slug === r.slug ? " active" : ""}`}
                  key={r.slug}
                  onClick={() => setSlug(r.slug)}
                >
                  <span className="avatar">
                    {r.name.slice(0, 2).toUpperCase()}
                  </span>
                  <div>
                    <strong>{r.name}</strong>
                    <p>Project conversation</p>
                  </div>
                </button>
              ))}
            </aside>
            <section className="chat-main">
              <div className="chat-head">
                <h3>{rooms.find((r) => r.slug === slug)?.name || slug}</h3>
                <p className="small">Shared project conversation</p>
              </div>
              <div className="messages" aria-live="polite">
                {messages.length ? (
                  messages.map((msg) => (
                    <div
                      className={`message${msg.own ? " mine" : ""}`}
                      key={msg.id}
                    >
                      {!msg.own && (
                        <span className="avatar">
                          {msg.sender.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                      <div>
                        <small>
                          {msg.own ? "You" : msg.sender}
                          {msg.time
                            ? ` · ${new Date(msg.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
                            : ""}
                        </small>
                        <div className="bubble">{msg.text}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <EmptyState
                    title="Start the conversation."
                    hint="Share a question, an update, or the context your team needs next."
                  />
                )}
              </div>
              <form
                className="composer"
                onSubmit={(e) => {
                  e.preventDefault();
                  void send();
                }}
              >
                <input
                  aria-label="Send a message"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Message the project team…"
                  required
                  maxLength={4000}
                />
                <button
                  className="btn primary"
                  type="submit"
                  disabled={sendBusy || !draft.trim()}
                  aria-label="Send message"
                >
                  <Send size={17} />
                  {sendBusy ? "Sending…" : "Send"}
                </button>
              </form>
            </section>
          </div>
        ) : activeTab === "calls" ? (
          <>
            <div className="page-head">
              <div>
                <h2>Make time for a conversation.</h2>
                <p>Schedule a focused discussion for this project.</p>
              </div>
            </div>
            <div className="two">
              <section className="panel">
                <h3>Project calls</h3>
                {calls.length ? (
                  calls.map((c) => (
                    <div className="setting" key={c.id}>
                      <div>
                        <strong>{c.title}</strong>
                        <p>{c.status}</p>
                      </div>
                      <button className="btn" onClick={() => joinCall(c.id)}>
                        Join
                      </button>
                    </div>
                  ))
                ) : (
                  <EmptyState
                    title="No calls scheduled."
                    hint="Add a call title and create the next team conversation."
                  />
                )}
              </section>
              <section className="panel">
                <h3>Schedule a call</h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void scheduleCall();
                  }}
                  style={{ marginTop: 22 }}
                >
                  <div className="field">
                    <label htmlFor="call-title">Call title</label>
                    <input
                      className="input"
                      id="call-title"
                      value={callTitle}
                      onChange={(e) => setCallTitle(e.target.value)}
                      required
                      placeholder="Weekly engineering catch-up"
                    />
                  </div>
                  <button
                    className="btn primary"
                    type="submit"
                    disabled={!callTitle.trim()}
                  >
                    <Phone size={16} />
                    Create call
                  </button>
                </form>
                {callMessage && (
                  <p
                    className="form-notice"
                    role="status"
                    style={{ marginTop: 20 }}
                  >
                    {callMessage}
                  </p>
                )}
              </section>
            </div>
          </>
        ) : (
          <div className="two">
            <section className="panel">
              <span className="project-icon">
                <Bot size={23} />
              </span>
              <h2 style={{ margin: "20px 0 10px" }}>Engineering assistant</h2>
              <p className="small" style={{ marginBottom: 25 }}>
                Turn a conversation or project question into a clearer next
                step.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void askAi();
                }}
              >
                <div className="field">
                  <label htmlFor="assist-kind">What would help?</label>
                  <select
                    id="assist-kind"
                    value={aiKind}
                    onChange={(e) => setAiKind(e.target.value as typeof aiKind)}
                  >
                    {AI_KINDS.map((k) => (
                      <option value={k} key={k}>
                        {k.replaceAll("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="assist-prompt">
                    Give it a little context
                  </label>
                  <textarea
                    id="assist-prompt"
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    required
                    placeholder="Help us turn the architecture review into a plan…"
                  />
                </div>
                <button
                  className="btn primary"
                  disabled={!aiPrompt.trim()}
                  type="submit"
                >
                  <ArrowRight size={16} />
                  Find the next step
                </button>
              </form>
            </section>
            <section className="panel">
              <h3>Your next step</h3>
              <p
                className="small"
                role="status"
                style={{
                  marginTop: 18,
                  whiteSpace: "pre-wrap",
                  lineHeight: 1.9,
                }}
              >
                {aiReply}
              </p>
              <div className="quiet-box" style={{ marginTop: 25 }}>
                <strong>You stay in charge.</strong>
                <p>
                  Review suggested changes with the team before committing them
                  to the project.
                </p>
              </div>
            </section>
          </div>
        )}
        {dmRequests.length > 0 && (
          <section className="panel" style={{ marginTop: 24 }}>
            <h3>Message requests</h3>
            {dmRequests.map((r) => (
              <div className="setting" key={r.id}>
                <div>
                  <p>{r.body}</p>
                  <small>{r.status}</small>
                </div>
                {r.status === "pending" && (
                  <div className="row wrap">
                    <button
                      className="btn"
                      onClick={() => reviewRequest(r.id, "accepted")}
                    >
                      Accept
                    </button>
                    <button
                      className="btn"
                      onClick={() => reviewRequest(r.id, "declined")}
                    >
                      Decline
                    </button>
                  </div>
                )}
              </div>
            ))}
          </section>
        )}
      </main>
    </>
  );
}
