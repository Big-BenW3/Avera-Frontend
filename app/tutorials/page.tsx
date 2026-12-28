"use client";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  Code2,
  Compass,
  Layers,
  MessageSquare,
  Settings,
  Users,
} from "lucide-react";
import { ProductNav } from "@/components/ProductNav";
import { learningUnits } from "@/lib/tutorials";
import { useLearningProgress } from "@/lib/learning-progress";
const icons = [Compass, Layers, Code2, Users, MessageSquare, Settings];
export default function Tutorials() {
  const { progress } = useLearningProgress();
  const done = learningUnits.filter(
    (u) => (progress[u.id] || []).length === u.steps.length,
  ).length;
  return (
    <>
      <ProductNav />
      <main className="app-content">
        <div className="page-head">
          <div>
            <h1>Get your team up to speed.</h1>
            <p>
              Practical walkthroughs for planning, building, and working
              together.
            </p>
          </div>
        </div>
        <section className="tutorial-top">
          <div>
            <h2>
              Your workspace.
              <br />
              One clear step at a time.
            </h2>
            <p>
              Follow a short lesson, then try it in your project. Progress is
              saved in this browser.
            </p>
          </div>
          <div className="tutorial-progress">
            <div className="row between">
              <strong>Your progress</strong>
              <span className="tag purple">
                {done} of {learningUnits.length}
              </span>
            </div>
            <div className="progress">
              <i style={{ width: `${(done / learningUnits.length) * 100}%` }} />
            </div>
            <p>
              {done === learningUnits.length
                ? "All tutorials complete. You’re ready to work with your team."
                : "Start anywhere. Each lesson stands on its own."}
            </p>
          </div>
        </section>
        <div className="tutorial-grid">
          {learningUnits.map((u, i) => {
            const n = (progress[u.id] || []).length,
              complete = n === u.steps.length,
              Icon = icons[i] || BookOpen;
            return (
              <article className="lesson-card" key={u.id}>
                <div className="row">
                  <span className="project-icon">
                    <Icon size={22} />
                  </span>
                  <span className={`tag ${complete ? "green" : ""}`}>
                    {complete ? "Complete" : u.time}
                  </span>
                </div>
                <h3>{u.title}</h3>
                <p>{u.desc}</p>
                <div
                  className="small"
                  style={{ fontSize: 10, marginBottom: 18 }}
                >
                  {u.steps.length} steps{n ? ` · ${n} completed` : ""}
                </div>
                <Link className="text-link" href={`/tutorials/${u.id}`}>
                  {complete
                    ? "Review tutorial"
                    : n
                      ? "Continue tutorial"
                      : "Start tutorial"}
                  {complete ? <Check size={15} /> : <ArrowRight size={15} />}
                </Link>
              </article>
            );
          })}
        </div>
      </main>
    </>
  );
}
