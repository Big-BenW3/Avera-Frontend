"use client";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowDown,
  ArrowUpRight,
  Lightbulb,
  Layers,
  Columns3,
  MessagesSquare,
  BookOpen,
  Code2,
  PanelsTopLeft,
  LayoutDashboard,
} from "lucide-react";
import "./landing.css";

const steps = [
  [
    "Propose",
    "A faster sign-in",
    "Let returning teammates sign in with a passkey.",
    ["Proposal author", "Mira Okonkwo"],
    ["Reviewers", "Platform team"],
    ["Decision", "Approved"],
  ],
  [
    "Scope",
    "Passkeys for web",
    "Plan the work and agree on a first release.",
    ["Project lead", "Alex Morgan"],
    ["Milestone", "Private beta"],
    ["Target", "Jan 15"],
  ],
  [
    "Build",
    "Sprint 12",
    "See which tasks need a hand.",
    ["Register credentials", "Done"],
    ["Build recovery flow", "In progress"],
    ["Test browser support", "In review"],
  ],
  [
    "Review",
    "Beta checks",
    "Resolve feedback before the rollout.",
    ["Design review", "Approved"],
    ["Code review", "Approved"],
    ["Acceptance tests", "Passed"],
  ],
  [
    "Release",
    "Ready for beta",
    "Check the last details before inviting the team.",
    ["Security review", "Passed"],
    ["Browser checks", "Passed"],
    ["Release notes", "Published"],
  ],
] as const;
const roles = [
  [
    Code2,
    "Engineers",
    "Pick up a task with the decisions behind it. Track the work through code review.",
    "Open sprint board",
    "/spaces?tab=tasks",
  ],
  [
    Layers,
    "Product managers",
    "Turn a proposal into a project. See who owns each task and what’s ready to ship.",
    "Explore projects",
    "/spaces",
  ],
  [
    PanelsTopLeft,
    "Designers",
    "Share a design direction and keep feedback close to the work it changes.",
    "See team conversations",
    "/inbox",
  ],
  [
    LayoutDashboard,
    "Team leads",
    "Spot blocked work, check release progress and see where the team needs help.",
    "View overview",
    "/discover",
  ],
] as const;

const tools = [
  [Lightbulb, "Proposals", "/ideas"],
  [Layers, "Projects", "/spaces"],
  [Columns3, "Sprint board", "/spaces?tab=tasks"],
  [MessagesSquare, "Team inbox", "/inbox"],
  [BookOpen, "Guides", "/tutorials"],
] as const;
function Brand() {
  return (
    <Link href="/" className="logo">
      <svg width="35" height="32" viewBox="0 0 35 32" fill="currentColor">
        <path d="M0 30 14 2h8L8 30zm12 0L24 6l4 8-8 16zm12 0 6-12 5 12z" />
      </svg>
      avera
    </Link>
  );
}
function Workflow() {
  const root = useRef<HTMLElement>(null),
    pin = useRef<HTMLDivElement>(null),
    span = useRef(0);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const el = root.current!,
      panel = pin.current!,
      motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function update() {
      frame = 0;
      if (!span.current) return;
      setIndex(
        Math.max(
          0,
          Math.min(
            steps.length - 1,
            Math.floor(
              (-el.getBoundingClientRect().top * steps.length) / span.current,
            ),
          ),
        ),
      );
    }
    function scroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function size() {
      const h = document.documentElement.clientHeight;
      span.current =
        !motion.matches && panel.scrollHeight <= h + 1
          ? Math.round(h * 2.15)
          : 0;
      el.style.height = span.current ? span.current + h + "px" : "auto";
      panel.style.position = span.current ? "sticky" : "relative";
      update();
    }
    const observer = new ResizeObserver(size);
    observer.observe(panel);
    size();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", size);
    motion.addEventListener("change", size);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", size);
      motion.removeEventListener("change", size);
    };
  }, []);
  function jump(i: number) {
    if (span.current)
      window.scrollTo({
        top:
          window.scrollY +
          root.current!.getBoundingClientRect().top +
          ((i + 0.5) * span.current) / steps.length,
        behavior: "instant",
      });
    setIndex(i);
  }
  const [step, title, copy, ...rows] = steps[index];
  return (
    <section id="workflow" ref={root}>
      <div className="pin" ref={pin}>
        <div className="wrap split">
          <div>
            <div className="caption">How it works</div>
            <h2>
              One idea.
              <br />
              <span>Five steps.</span>
            </h2>
            <div className="steps">
              {steps.map(([s], i) => (
                <button
                  key={s}
                  className={i === index ? "active" : ""}
                  aria-pressed={i === index}
                  onClick={() => jump(i)}
                >
                  <small>0{i + 1}</small>
                  {s}
                  <ArrowRight size={18} />
                </button>
              ))}
            </div>
          </div>
          <div className="stage" aria-live="polite">
            <div className="sample" key={step}>
              <div className="between">
                <b>Platform engineering</b>
                <span className="tag">{step}</span>
              </div>
              <h3>{title}</h3>
              <p>{copy}</p>
              {rows.map(([l, r]) => (
                <div key={l} className="between">
                  <span>{l}</span>
                  <b>{r}</b>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
export default function Home() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("arrived");
            observer.unobserve(e.target);
          }
        }),
      { threshold: 0.12 },
    );
    document
      .querySelectorAll("#people .role")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <div className="marketing-page">
      <nav className="public-nav">
        <Brand />
        <div className="nav-links">
          <Link href="/discover">Workspace</Link>
          <a href="#workflow">How it works</a>
          <a href="#people">Who it’s for</a>
          <a href="#faq">FAQ</a>
        </div>
        <div className="nav-actions">
          <Link href="/login">Sign in</Link>
          <Link className="btn primary" href="/signup">
            Get started <ArrowUpRight size={18} />
          </Link>
        </div>
      </nav>
      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow">Plan · Build · Release</div>
            <h1>
              Build better.
              <br />
              <span>Ship together.</span>
            </h1>
            <p>
              One workspace for engineering, product, and design. <br />
              Keep tasks, code, and decisions connected.
            </p>
          </div>
          <div className="art">
            <svg className="hands" viewBox="0 0 1440 374" aria-hidden="true">
              <defs>
                <clipPath id="l">
                  <path d="M0 0H650L669 256V860H0Z" />
                </clipPath>
                <clipPath id="r">
                  <path d="M670 0H1280V860H670Z" />
                </clipPath>
                <filter id="print" colorInterpolationFilters="sRGB">
                  <feColorMatrix type="saturate" values="0" />
                  <feComponentTransfer>
                    <feFuncR
                      type="table"
                      tableValues="0 .02 .035 .055 .09 .16 .29 .55 .78 .91 1"
                    />
                    <feFuncG
                      type="table"
                      tableValues=".09 .16 .22 .28 .32 .42 .55 .71 .85 .94 1"
                    />
                    <feFuncB
                      type="table"
                      tableValues=".45 .65 .87 .99 1 1 1 1 1 1 1"
                    />
                  </feComponentTransfer>
                </filter>
                <image
                  id="photo"
                  href="/images/connection.jpg"
                  width="1280"
                  height="860"
                />
                <pattern
                  id="dot"
                  width="3"
                  height="3"
                  patternUnits="userSpaceOnUse"
                >
                  <circle cx="1" cy="1" r=".65" fill="white" />
                </pattern>
                <path
                  id="spark"
                  d="M0 -22Q2 -2 19 0Q2 2 0 22Q-2 2 -19 0Q-2 -2 0 -22"
                  fill="#104fff"
                />
              </defs>
              <g fill="none" stroke="#b4caff" stroke-width=".9">
                <ellipse
                  cx="720"
                  cy="190"
                  rx="705"
                  ry="96"
                  transform="rotate(-10 720 190)"
                />
                <ellipse
                  cx="720"
                  cy="190"
                  rx="665"
                  ry="110"
                  transform="rotate(11 720 190)"
                />
                <path d="M720 128v123M0 190h1440" stroke-dasharray="2 7" />
              </g>
              <g className="hand leftHand">
                <g
                  transform="translate(657 193) rotate(36) scale(1.13) translate(-660 -278)"
                  clipPath="url(#l)"
                  filter="url(#print)"
                  style={{ mixBlendMode: "multiply" }}
                >
                  <use href="#photo" />
                </g>
              </g>
              <g className="hand rightHand">
                <g
                  transform="translate(783 193) rotate(10) scale(1.17) translate(-677 -230)"
                  clipPath="url(#r)"
                  filter="url(#print)"
                  style={{ mixBlendMode: "multiply" }}
                >
                  <use href="#photo" />
                </g>
              </g>
              <rect width="1440" height="374" fill="url(#dot)" opacity=".44" />
              <use href="#spark" transform="translate(720 193) scale(1.35)" />
              <use href="#spark" transform="translate(244 315) scale(.5)" />
              <use href="#spark" transform="translate(1190 67) scale(.5)" />
            </svg>
          </div>

          <div className="hero-cta">
            <Link className="btn primary" href="/discover">
              Explore workspace <ArrowRight size={18} />
            </Link>
            <a className="btn" href="#workflow">
              How it works <ArrowDown size={18} />
            </a>
          </div>
          <div className="hero-foot">
            {tools.map(([Icon, title, path], i) => (
              <Fragment key={title}>
                {i > 0 && <i />}
                <Link href={path}>
                  <Icon size={22} />
                  {title}
                </Link>
              </Fragment>
            ))}
          </div>
        </section>
        <Workflow />
        <section className="flow roles" id="people">
          <div className="wrap">
            <div className="caption">Who it’s for</div>
            <h2>
              Different roles.
              <br />
              <span>One team.</span>
            </h2>
            <div className="role-grid">
              {roles.map(([Icon, title, copy, label, route]) => (
                <Link key={title} className="role" href={route}>
                  <span className="role-icon">
                    <Icon size={25} />
                  </span>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                  <span className="role-link">
                    {label} <ArrowRight size={18} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
        <section className="wrap split" id="faq">
          <div>
            <div className="caption">FAQ</div>
            <h2>
              Common
              <br />
              <span>questions.</span>
            </h2>
          </div>
          <div>
            {[
              [
                "Who is Avera for?",
                "Engineering, product, and design teams that plan and release software together.",
              ],
              [
                "Where should I start?",
                "Create a project, invite your teammates and add the first task to your sprint board.",
              ],
              [
                "Where can I join a call?",
                "Open Calls in a project or choose a room from your inbox.",
              ],
              [
                "How do I edit code?",
                "Open Code in a project and connect your GitHub repository. Select a file to edit and review your changes before committing.",
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="closing">
          <h2>
            Ready to <span>ship?</span>
          </h2>
          <Link className="btn primary" href="/signup">
            Get started <ArrowRight size={18} />
          </Link>
        </section>
      </main>
      <footer className="footer between">
        <Brand />
        <Link href="/tutorials">Team guides</Link>
        <Link href="/login">Sign in</Link>
      </footer>
    </div>
  );
}
