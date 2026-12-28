"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { ProductNav } from "@/components/ProductNav";
import { WorkflowPreview } from "@/components/WorkflowPreview";
import { learningUnits, lessonHref } from "@/lib/tutorials";
import { useLearningProgress } from "@/lib/learning-progress";
export default function Lesson() {
  const { lesson } = useParams<{ lesson: string }>(),
    unit = learningUnits.find((u) => u.id === lesson),
    { progress, ready, complete } = useLearningProgress();
  const [step, setStep] = useState(0);
  useEffect(() => {
    setStep(0);
  }, [lesson]);
  if (!unit)
    return (
      <>
        <ProductNav />
        <main className="app-content">
          <div className="empty">
            <h1>Tutorial not found.</h1>
            <p>Choose a lesson from the library to get started.</p>
            <Link className="btn primary" href="/tutorials">
              All tutorials
            </Link>
          </div>
        </main>
      </>
    );
  const done = progress[unit.id] || [],
    finished = step === unit.steps.length,
    s = unit.steps[step];
  return (
    <>
      <ProductNav />
      <main className="app-content">
        <Link href="/tutorials" className="app-link-back">
          ‹ All tutorials
        </Link>
        <div className="page-head">
          <div>
            <h1>{unit.title}</h1>
            <p>{unit.time} · Interactive walkthrough</p>
          </div>
          <span
            className={`tag ${done.length === unit.steps.length ? "green" : "purple"}`}
          >
            {done.length} of {unit.steps.length} steps complete
          </span>
        </div>
        <div className="lesson-layout">
          <aside className="panel lesson-outline">
            <h3>In this tutorial</h3>
            <div>
              {unit.steps.map((s, i) => (
                <button
                  className="lesson-step"
                  aria-current={step === i ? "step" : undefined}
                  key={s.title}
                  onClick={() => setStep(i)}
                >
                  <span className="step-num">
                    {done.includes(i) ? "✓" : i + 1}
                  </span>
                  <span>{s.title}</span>
                </button>
              ))}
            </div>
          </aside>
          <section className="panel lesson-stage" aria-live="polite">
            {finished ? (
              <div className="lesson-complete">
                <span className="project-icon">
                  <Check size={24} />
                </span>
                <h2>Tutorial complete.</h2>
                <p>
                  You&apos;ve covered the key steps. Try the workflow in your
                  project, or choose another lesson.
                </p>
                <div className="row">
                  <Link
                    className="btn primary"
                    href={lessonHref(unit.steps.at(-1)!.to)}
                  >
                    Try it in the workspace
                    <ArrowRight size={16} />
                  </Link>
                  <Link className="btn" href="/tutorials">
                    All tutorials
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <p
                  className="small"
                  style={{ fontSize: 10, margin: "0 0 12px" }}
                >
                  Step {step + 1} of {unit.steps.length}
                </p>
                <h2>{s.title}</h2>
                <p>{s.body}</p>
                <div className="how-preview">
                  <WorkflowPreview stage={s.view + 1} />
                </div>
                <div className="lesson-tip">{s.tip}</div>
                <div className="row between">
                  <Link className="btn" href={lessonHref(s.to)}>
                    {s.action}
                    <ArrowRight size={15} />
                  </Link>
                  <button
                    className="btn primary"
                    disabled={!ready}
                    onClick={() => {
                      complete(unit.id, step);
                      setStep(step + 1);
                    }}
                  >
                    {step === unit.steps.length - 1
                      ? "Complete tutorial"
                      : "Complete step & continue"}
                    <Check size={15} />
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
