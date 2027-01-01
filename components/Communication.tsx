"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Send, Phone, Bot, ArrowRight } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useMe } from "@/lib/auth";
import { useSpaceRealtime } from "@/lib/realtime";
import { toChatMessage, type ChatMessage } from "@/lib/models";

import { ProductNav } from "@/components/ProductNav";
import { EmptyState, FieldError } from "@/components/Modal";

const Meeting = dynamic(() => import("./Meeting"), {
  ssr: false,
  loading: () => <p>Opening call…</p>,
});
const AI_KINDS = [
  "planning_interview",
  "proposal",
  "summary",
  "task_breakdown",
  "memory_question",
] as const;

export function Communication({
  room,
  initialTab,
}: {
  room?: string;
  initialTab?: string;
}) {
  const router = useRouter();
  const { user } = useMe();
  const search = useSearchParams();
  const [slug, setSlug] = useState(room ?? search.get("space") ?? "");
  const [rooms, setRooms] = useState<Array<{ slug: string; name: string }>>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [sendBusy, setSendBusy] = useState(false);
  const activeTab =
    initialTab ??
    (["messages", "calls", "assist"].includes(search.get("tab") || "")
      ? search.get("tab")!
      : "messages");
  const [session, setSession] = useState<{
    title: string;
    serverUrl: string;
    token: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [starts, setStarts] = useState("");
  const [callMessage, setCallMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [chatError, setChatError] = useState<string | null>(null);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiKind, setAiKind] = useState<(typeof AI_KINDS)[number]>("summary");
  const [aiReply, setAiReply] = useState(
    "I'm here to help the team make the next useful thing easier to see.",
  );
  const [calls, setCalls] = useState<
    Array<{ id: string; title: string; startsAt?: string; status: string }>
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
    if (!room)
      api.chat
        .dmRequests()
        .then(({ items }) => setDmRequests(items))
        .catch(() => {});
  });

  useEffect(() => {
    if (!slug) return;
    let stale = false;
    setLoading(true);
    Promise.allSettled([api.chat.history(slug), api.calls.list(slug)]).then(
      ([history, list]) => {
        if (stale) return;
        if (history.status === "fulfilled")
          setMessages(
            history.value.items.map((m) => toChatMessage(m, user?.id)),
          );
        else if (activeTab === "messages")
          setChatError(
            "Could not load this conversation. Check your project access and reload.",
          );
        if (list.status === "fulfilled") setCalls(list.value.items);
        else if (activeTab === "calls")
          setChatError(
            "Could not load calls. Check your project access and reload.",
          );
        setLoading(false);
      },
    );
    return () => {
      stale = true;
    };
  }, [slug, user?.id, activeTab]);

  useEffect(() => {
    if (!room)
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
        if (!room && !search.get("space") && list.length > 0)
          setSlug(list[0].slug);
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

  async function scheduleCall(now = false) {
    if (busy || !slug || (!now && !callTitle.trim())) return;
    if (!now && starts && Date.parse(starts) <= Date.now()) {
      setChatError("Choose a future time.");
      return;
    }
    setBusy(true);
    setChatError(null);
    setCallMessage("");
    try {
      const { call } = await api.calls.create(slug, {
        title: now ? "Team call" : callTitle.trim(),
        ...(!now && starts ? { startsAt: new Date(starts).toISOString() } : {}),
      });
      setCalls((prev) => [call, ...prev.filter((c) => c.id !== call.id)]);
      if (now) {
        await joinCall(call.id, call.title);
      } else {
        setCallTitle("");
        setStarts("");
        setCallMessage("Call created.");
      }
    } catch (e) {
      setChatError(
        e instanceof Error ? e.message : "Could not create this call.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function joinCall(id: string, title: string) {
    setBusy(true);
    setChatError(null);
    try {
      const { serverUrl, token } = await api.calls.join(id);
      setSession({ title, serverUrl, token });
    } catch (e) {
      setChatError(
        e instanceof Error ? e.message : "Could not join this call.",
      );
    } finally {
      setBusy(false);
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
      {!room && <ProductNav />}
      {session && <Meeting session={session} leave={() => setSession(null)} />}
      <div className={room ? "embedded-room" : "app-content"}>
        {!room && (
          <>
            <div className="page-head">
              <div>
                <h1>{activeTab === "calls" ? "Calls" : "Inbox"}</h1>
                <p>Project discussions, calls, and engineering support.</p>
              </div>
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="space-room">Project room</label>
                <select
                  id="space-room"
                  value={slug}
                  onChange={(e) =>
                    router.push(
                      "/inbox?" +
                        new URLSearchParams({
                          space: e.target.value,
                          tab: activeTab,
                        }),
                    )
                  }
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
            <div
              className="app-tab-row"
              role="tablist"
              aria-label="Inbox sections"
            >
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
                    router.push(
                      "/inbox?" +
                        new URLSearchParams({ space: slug, tab: key }),
                    );
                  }}
                >
                  {title}
                </button>
              ))}
            </div>
          </>
        )}
        <FieldError message={chatError} />
        {!slug ? (
          <div className="panel">
            <EmptyState
              title="Choose a project to start."
              hint="Select one of your project rooms to see its messages, calls, and engineering assistance."
            />
          </div>
        ) : loading ? (
          <p role="status">Loading project room…</p>
        ) : activeTab === "messages" ? (
          <div className="chat-layout">
            {!room && (
              <aside className="chat-list">
                <h3>Project rooms</h3>
                {rooms.map((r, i) => (
                  <button
                    className={`conversation${slug === r.slug ? " active" : ""}`}
                    key={r.slug}
                    onClick={() =>
                      router.push(
                        "/inbox?" +
                          new URLSearchParams({
                            space: r.slug,
                            tab: activeTab,
                          }),
                      )
                    }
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
            )}
            <section className="chat-main">
              <div className="chat-head">
                <h3>{rooms.find((r) => r.slug === slug)?.name || slug}</h3>
                <button
                  className="btn primary"
                  disabled={busy}
                  onClick={() => scheduleCall(true)}
                >
                  <Phone size={16} />
                  Start call
                </button>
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
                <h2>Upcoming calls</h2>
                <p>Schedule a discussion for this project.</p>
              </div>
              <button
                className="btn primary"
                disabled={busy}
                onClick={() => scheduleCall(true)}
              >
                <Phone size={16} />
                Start call
              </button>
            </div>
            <div className="two">
              <section className="panel">
                <h3>Project calls</h3>
                {calls.length ? (
                  calls.map((c) => (
                    <div className="setting" key={c.id}>
                      <div>
                        <strong>{c.title}</strong>
                        <p>
                          {c.status}
                          {c.startsAt
                            ? " · " + new Date(c.startsAt).toLocaleString()
                            : ""}
                        </p>
                      </div>
                      <button
                        className="btn"
                        disabled={busy || c.status === "ended"}
                        onClick={() => joinCall(c.id, c.title)}
                      >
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
                  <label className="field">
                    Start time (local)
                    <input
                      className="input"
                      type="datetime-local"
                      value={starts}
                      onChange={(e) => setStarts(e.target.value)}
                      required
                    />
                  </label>
                  <button
                    className="btn primary"
                    type="submit"
                    disabled={busy || !callTitle.trim()}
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
        {!room && dmRequests.length > 0 && (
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
      </div>
    </>
  );
}
