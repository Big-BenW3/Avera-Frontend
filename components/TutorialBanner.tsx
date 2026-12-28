"use client";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { learningUnits } from "@/lib/tutorials";
import { useLearningProgress } from "@/lib/learning-progress";
export function TutorialBanner() {
  const { progress } = useLearningProgress();
  const done = learningUnits.filter(
    (u) => (progress[u.id] || []).length === u.steps.length,
  ).length;
  return (
    <section className="tutorial-banner">
      <div className="row">
        <Compass size={20} />
        <div>
          <strong>A clear start for your team.</strong>
          <p>Learn the workspace with short, interactive tutorials.</p>
        </div>
      </div>
      <div className="row">
        <div>
          <span className="small">
            {done} of {learningUnits.length} completed
          </span>
          <div className="progress">
            <i style={{ width: `${(done / learningUnits.length) * 100}%` }} />
          </div>
        </div>
        <Link className="btn" href="/tutorials">
          Open tutorials
          <ArrowRight size={15} />
        </Link>
      </div>
    </section>
  );
}
