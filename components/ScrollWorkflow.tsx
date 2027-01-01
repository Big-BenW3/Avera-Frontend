"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WorkflowPreview } from "./WorkflowPreview";
const stages = [
  {
    short: "Propose",
    title: "Capture the right problem",
    desc: "Start with a clear problem.",
    href: "/ideas",
    action: "Explore proposals",
  },
  {
    short: "Scope",
    title: "Align on scope and ownership",
    desc: "Set the goal. Give it an owner.",
    href: "/spaces",
    action: "Open your projects",
  },
  {
    short: "Build",
    title: "Build with shared context",
    desc: "Keep tasks, code, and design together.",
    href: "/spaces?tab=tasks",
    action: "Open the sprint board",
  },
  {
    short: "Release",
    title: "Review, release, and learn",
    desc: "Review together. Ship with clarity.",
    href: "/spaces?tab=activity",
    action: "Review release context",
  },
];
export function ScrollWorkflow() {
  const section = useRef<HTMLElement>(null),
    controller = useRef<((i: number, keyboard: boolean) => void) | null>(null),
    [active, setActive] = useState(0);
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const sheets = Array.from(el.querySelectorAll<HTMLElement>(".story-sheet")),
      bar = el.querySelector<HTMLElement>(".story-track i"),
      reduce = matchMedia("(prefers-reduced-motion: reduce)"),
      short = matchMedia("(max-height: 680px)");
    let frame = 0;
    const clamp = (n: number) => Math.min(1, Math.max(0, n));
    const paint = (t: number) => {
      const n = clamp(t) * 3.35;
      const current = Math.min(3, Math.floor(n + 0.13));
      setActive(current);
      sheets.forEach((sheet, i) => {
        const offset = n - i;
        const fade = offset < 0
          ? clamp((offset + 0.13) / 0.13)
          : i === 3 ? 1 : clamp((0.87 - offset) / 0.13);
        const opacity = fade * fade * (3 - 2 * fade);
        const visible = i === current;
        sheet.style.transform = reduce.matches
          ? "none"
          : `translateY(${(offset < 0 ? 12 : -8) * (1 - opacity)}px)`;
        sheet.style.opacity = String(visible ? opacity : 0);
        sheet.style.visibility = visible ? "visible" : "hidden";
      });
      if (bar) bar.style.transform = `scaleX(${clamp(t)})`;
    };
    const update = () => {
      frame = 0;
      if (reduce.matches || short.matches) return;
      const rect = el.getBoundingClientRect();
      if (rect.top > innerHeight || rect.bottom < 0) return;
      paint(-rect.top / (el.offsetHeight - innerHeight));
    };
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const mode = () => {
      el.classList.toggle("story-reduced", reduce.matches);
      if (reduce.matches || short.matches) paint(0);
      else update();
    };
    controller.current = (i, keyboard) => {
      if (reduce.matches || short.matches) {
        paint(i / 3.35);
        return;
      }
      window.scrollTo({
        top:
          scrollY +
          el.getBoundingClientRect().top +
          (i / 3.35) * (el.offsetHeight - innerHeight),
        behavior: keyboard ? "instant" : "smooth",
      });
    };
    mode();
    addEventListener("scroll", scroll, { passive: true });
    addEventListener("resize", mode);
    reduce.addEventListener("change", mode);
    short.addEventListener("change", mode);
    return () => {
      removeEventListener("scroll", scroll);
      removeEventListener("resize", mode);
      reduce.removeEventListener("change", mode);
      short.removeEventListener("change", mode);
      cancelAnimationFrame(frame);
      controller.current = null;
    };
  }, []);
  return (
    <section
      ref={section}
      className="scroll-workflow"
      id="how"
      aria-label="How Avera works"
    >
      <div className="story-sticky">
        <div className="story-intro">
          <h2>
            Good work moves forward.
            <br />
            The context stays connected.
          </h2>
          <p>
            From first idea to release. One shared thread.
          </p>
        </div>
        <div className="story-grid">
          <nav className="story-steps" aria-label="Workflow stages">
            {stages.map((s, i) => (
              <button
                key={s.short}
                className="story-step"
                aria-pressed={active === i}
                onClick={(e) => controller.current?.(i, e.detail === 0)}
              >
                <span className="step-num">{i + 1}</span>
                <span>
                  <strong>
                    <span className="story-desktop-title">{s.title}</span>
                    <span className="story-mobile-title">{s.short}</span>
                  </strong>
                  <p>{s.desc}</p>
                </span>
              </button>
            ))}
          </nav>
          <div className="story-visual">
            <div className="story-deck">
              {stages.map((s, i) => (
                <article
                  key={s.short}
                  className="story-sheet"
                  data-active={active === i}
                  aria-hidden={active !== i}
                  inert={active !== i}
                  style={{ zIndex: i + 1 }}
                >
                  <WorkflowPreview stage={i} />
                </article>
              ))}
            </div>
            <div className="story-bottom">
              <span>{stages[active].title}</span>
              <Link className="text-link" href={stages[active].href}>
                {stages[active].action}
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
        <div className="story-tracker" aria-hidden="true">
          <div className="story-track">
            <i />
          </div>
          <span>0{active + 1} / 04</span>
        </div>
      </div>
    </section>
  );
}
