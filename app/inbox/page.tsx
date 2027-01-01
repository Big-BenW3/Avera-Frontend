"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Communication } from "@/components/Communication";
function Inbox() {
  const search = useSearchParams();
  return <Communication key={search.toString()} />;
}
export default function InboxPage() {
  return (
    <Suspense fallback={<p>Loading inbox…</p>}>
      <Inbox />
    </Suspense>
  );
}
