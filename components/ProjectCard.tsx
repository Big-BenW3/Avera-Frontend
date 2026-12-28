import Link from "next/link";
import { ArrowUpRight, Layers } from "lucide-react";
import type { Space } from "@/lib/models";
export function ProjectCard({ space, tab }: { space: Space; tab?: string }) {
  return (
    <Link
      className="card project-card"
      href={`/spaces/${encodeURIComponent(space.slug)}${tab ? `?tab=${encodeURIComponent(tab)}` : ""}`}
    >
      <div className="card-top">
        <span className="project-icon">
          <Layers size={23} />
        </span>
        <span className="tag green">
          {space.status === "shipped" ? "Released" : "Building"}
        </span>
      </div>
      <h3>{space.name}</h3>
      <p className="desc">
        {space.purpose ||
          "Open this project to review its scope, roadmap, and team."}
      </p>
      <div className="card-foot">
        <span>{space.category}</span>
        <ArrowUpRight size={15} />
      </div>
    </Link>
  );
}
