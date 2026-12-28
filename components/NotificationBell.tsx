"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Bell } from "lucide-react";
import { api } from "@/lib/api";
export function NotificationBell() {
  const { data } = useQuery({
    queryKey: ["notifications", "unread"],
    queryFn: () => api.notifications.list(true),
    retry: 1,
  });
  const count = data?.items.length || 0;
  return (
    <Link
      className="bell-btn"
      href="/notifications"
      aria-label={`Notifications${count ? `, ${count} unread` : ""}`}
    >
      <Bell size={18} />
      {count > 0 && (
        <span className="bell-dot">{count > 9 ? "9+" : count}</span>
      )}
    </Link>
  );
}
