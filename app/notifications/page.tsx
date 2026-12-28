"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Check } from "lucide-react";
import { api } from "@/lib/api";
import { RequireAuth } from "@/lib/auth";
import { ProductNav } from "@/components/ProductNav";
import { EmptyState } from "@/components/Modal";
import { toast } from "@/components/Toast";
function Notifications() {
  const client = useQueryClient(),
    { data, isLoading, isError, refetch } = useQuery({
      queryKey: ["notifications"],
      queryFn: () => api.notifications.list(),
      retry: 1,
    });
  async function mark(id?: string) {
    try {
      if (id) await api.notifications.markRead(id);
      else await api.notifications.markAll();
      await client.invalidateQueries({ queryKey: ["notifications"] });
    } catch {
      toast("Could not update notifications. Please try again.", "error");
    }
  }
  return (
    <>
      <ProductNav />
      <main className="app-content">
        <div className="page-head">
          <div>
            <h1>Notifications</h1>
            <p>Mentions, assigned work, and project updates.</p>
          </div>
          <button
            className="btn"
            onClick={() => mark()}
            disabled={!data?.items.some((n) => !n.readAt)}
          >
            Mark all as read
          </button>
        </div>
        <div className="panel">
          {isLoading ? (
            <p role="status">Loading notifications…</p>
          ) : isError ? (
            <div className="data-error">
              <p>Notifications couldn&apos;t be loaded.</p>
              <button className="btn" onClick={() => refetch()}>
                Try again
              </button>
            </div>
          ) : data?.items.length ? (
            data.items.map((n) => (
              <div className="notifications-row" key={n.id}>
                <span className="project-icon">
                  <Bell size={18} />
                </span>
                <div style={{ flex: 1 }}>
                  <strong>{n.kind.replace(/[._]/g, " ")}</strong>
                  <p>
                    {n.createdAt
                      ? new Date(n.createdAt).toLocaleString()
                      : "Workspace update"}
                  </p>
                </div>
                {n.readAt ? (
                  <Check size={16} />
                ) : (
                  <button className="btn btn-sm" onClick={() => mark(n.id)}>
                    Mark read
                  </button>
                )}
              </div>
            ))
          ) : (
            <EmptyState
              title="You’re all caught up."
              hint="New mentions, invitations, and task updates will appear here."
            />
          )}
        </div>
      </main>
    </>
  );
}
export default function Page() {
  return (
    <RequireAuth>
      <Notifications />
    </RequireAuth>
  );
}
