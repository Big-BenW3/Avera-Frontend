"use client";
import { useState } from "react";
import { Plus } from "lucide-react";

const FAQS: { q: string; a: string }[] = [
  {
    q: "How does collaborating in a Space work?",
    a: "A Space is one room for the work: roadmap horizons (Now, Next, Later), a task board, planning notes you can promote into tasks, and an activity feed. Chat and voice or video calls sit beside the tasks they belong to, so decisions stay attached to the work instead of scrolling away in a separate app.",
  },
  {
    q: "Who can see my Space, and who controls who joins?",
    a: "New Spaces are private by default. Only invited members with a role can see tasks, chat, files, and code connections. Public Spaces can be found by signed-in members, and when a Space is recruiting, people can request to join or follow it. The owner controls visibility, invites, and bans from the Team tab.",
  },
  {
    q: "How does GitHub fit into collaboration?",
    a: "Connect a repository from the Build tab with its URL and an optional fine-grained token (Contents read to browse, read and write to commit). Files then appear inside the Space: open one, edit it, and save to commit straight back to GitHub, or jump out to GitHub or github.dev for full IDE work. Disconnecting deletes the stored token from Avera.",
  },
  {
    q: "What if my team does not use GitHub?",
    a: "Everything else works on its own. Roadmaps, tasks, planning notes, files, chat, and calls need no repository. GitHub only adds code context and in-Space editing for teams that want it.",
  },
  {
    q: "Do I need an account to browse or create?",
    a: "This page, the FAQ, and the legal pages are open to everyone. Discover, Ideas, creating a Space, joining one, and chat need a free account. If you head to those while signed out, you will be asked to sign in first and returned to the page you wanted afterwards.",
  },
  {
    q: "Is Avera free, and can I run it myself?",
    a: "The hosted beta is free and needs no credit card; we run it on our own infrastructure. The frontend and backend are separate codebases, and the backend can be self-hosted with PostgreSQL and Redis (plus optional storage, calls, and AI keys) if your organisation needs that. Self-hosting is a deployment project for technical teams, not a setting in the hosted app.",
  },
]

export default function Faq() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="faq-list">
      {FAQS.map((item, i) => {
        const isOpen = open === i;
        return (
          <div className="faq-item" key={item.q} data-open={isOpen}>
            <button
              type="button"
              className="faq-q"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : i)}
            >
              {item.q}
              <Plus size={16} className="faq-chev" aria-hidden="true" />
            </button>
            <div className="faq-a-wrap">
              <div className="faq-a-inner">
                <p className="faq-a">{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
