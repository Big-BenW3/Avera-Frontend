import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  Code2,
  Flag,
  Layers,
  Lock,
  MessageSquare,
  Plus,
  Users,
} from "lucide-react";
import { PublicNav } from "@/components/PublicNav";
import { DeliveryMap } from "@/components/WorkflowPreview";
import { ScrollWorkflow } from "@/components/ScrollWorkflow";
import { learningUnits } from "@/lib/tutorials";
export default function HomePage() {
  return (
    <>
      <PublicNav />
      <main className="landing landing-wide">
        <section className="landing-hero photo-hero">
          <div className="hero-inner">
            <div className="hero-copy">
              <div style={{ marginBottom: 23 }}>
                <span className="tag">
                  For engineering, product, and design teams
                </span>
              </div>
              <h1>
                Great teams.
                <br />
                Focused work.
                <br />
                Better releases.
              </h1>
              <p>
                Bring your roadmap, code, design, and conversations into one
                workspace. Give your team the context to move together.
              </p>
              <div className="row wrap">
                <Link href="/signup" className="btn primary">
                  <Plus size={17} />
                  Create your workspace
                </Link>
                <Link className="btn secondary-hero" href="/discover">
                  <Layers size={17} />
                  Explore the product
                </Link>
              </div>
              <p className="hero-assurance">
                From the first technical proposal to the next production
                release.
              </p>
            </div>
            <DeliveryMap />
          </div>
        </section>
        <div className="landing-body">
          <div className="hero-footnote">
            <span>
              <Flag size={15} />
              Clear ownership
            </span>
            <span>
              <Code2 size={15} />
              Connected engineering context
            </span>
            <span>
              <Users size={15} />
              One shared project workspace
            </span>
          </div>
          <ScrollWorkflow />
          <section className="landing-section">
            <div className="section-intro">
              <h2>
                Keep the work connected.
                <br />
                Keep the team focused.
              </h2>
              <p>
                Less time finding the latest update. More time making the next
                useful change.
              </p>
            </div>
            <div className="feature-workbench">
              <div className="feature-copy">
                <h3>The decision behind the task belongs with the task.</h3>
                <p>
                  Scope changes, design feedback, and implementation details
                  should stay with the project they belong to.
                </p>
                <ul className="feature-points">
                  <li>
                    <Flag size={17} />
                    Roadmaps and milestones everyone can follow
                  </li>
                  <li>
                    <Layers size={17} />A task board that makes ownership
                    visible
                  </li>
                  <li>
                    <MessageSquare size={17} />
                    Project conversations with lasting context
                  </li>
                  <li>
                    <Lock size={17} />
                    Member roles and project visibility controls
                  </li>
                </ul>
                <Link className="btn soft" href="/spaces">
                  Explore a project
                  <ArrowRight size={16} />
                </Link>
              </div>
              <div className="decision-log">
                <div className="decision-item">
                  <div className="row">
                    <span className="avatar a1">ML</span>
                    <strong>Product decision</strong>
                    <span className="tag green">Agreed</span>
                  </div>
                  <p>
                    Keep the first-run flow to a single project objective.
                    Introduce optional setup after the first task.
                  </p>
                  <span className="small">
                    Illustrative project / Project intake
                  </span>
                </div>
                <div className="decision-item">
                  <div className="row">
                    <Code2 size={18} />
                    <strong>Engineering handoff</strong>
                    <span className="tag purple">Ready</span>
                  </div>
                  <p>
                    The API contract and component reference are attached to the
                    implementation task.
                  </p>
                  <Link className="text-link" href="/spaces?tab=tasks">
                    Open your task boards
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            </div>
            <div className="integration-strip">
              <div>
                <h3>Your tools, in the project context.</h3>
                <p>
                  Bring repository, design, and meeting references into the same
                  workspace.
                </p>
              </div>
              <div className="row wrap">
                <Link href="/spaces?tab=build" className="btn">
                  <Code2 size={17} />
                  GitHub
                </Link>
                <Link href="/spaces?tab=design" className="btn">
                  <Layers size={17} />
                  Figma
                </Link>
                <Link href="/inbox?tab=calls" className="btn">
                  <Users size={17} />
                  Team calls
                </Link>
              </div>
            </div>
          </section>
          <section className="landing-section learning-landing">
            <div>
              <h2>
                Get your team moving
                <br />
                in a few clear steps.
              </h2>
              <p>
                Short, practical tutorials for setting up a project, planning a
                sprint, and working with your team. Pick a lesson and try the
                workflow yourself.
              </p>
              <Link href="/tutorials" className="btn primary">
                <BookOpen size={17} />
                Explore all tutorials
              </Link>
            </div>
            <div>
              {learningUnits.slice(0, 3).map((u) => (
                <Link
                  href={`/tutorials/${u.id}`}
                  className="lesson-teaser"
                  key={u.id}
                >
                  <span className="play-circle">
                    <BookOpen size={18} />
                  </span>
                  <div>
                    <h3>{u.title}</h3>
                    <p>{u.time} · Interactive walkthrough</p>
                  </div>
                  <ArrowRight size={18} />
                </Link>
              ))}
            </div>
          </section>
          <section className="landing-section faq-layout" id="faq">
            <div className="faq-intro">
              <h2>
                A few questions,
                <br />
                answered.
              </h2>
              <p>
                How Avera fits into a development team&apos;s day-to-day work.
              </p>
              <Link className="text-link" href="/tutorials">
                Start with a tutorial
                <ArrowRight size={15} />
              </Link>
            </div>
            <div>
              {[
                [
                  "Who is Avera designed for?",
                  "Development teams working across engineering, product, and design. Each project gives everyone a shared place for planning, technical references, tasks, and the conversations behind the work.",
                ],
                [
                  "How does a project workspace work?",
                  "Each project groups its objective, roadmap, task board, planning notes, repository, design files, team, and activity. Move between sections while keeping the same project context.",
                ],
                [
                  "Does Avera replace GitHub or Figma?",
                  "Keep your existing tools close to the project plan. Connect a repository in Build or add design references in Design, alongside your tasks and discussions.",
                ],
                [
                  "Can a project be private?",
                  "Yes. Choose project visibility during setup and manage the project’s members and invitations from its Team tab.",
                ],
                [
                  "Is there a dark theme?",
                  "Yes. Use the theme control in the lower-right corner. Your choice is remembered in this browser.",
                ],
                [
                  "Where should my team start?",
                  "Follow the workspace tutorial, create a project with a shared objective, invite your team, and add the first milestone and tasks.",
                ],
              ].map(([q, a], i) => (
                <details className="faq-item" key={q} open={i === 0}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </section>
          <section className="landing-cta">
            <div>
              <h2>
                Give your next release
                <br />a clearer workspace.
              </h2>
              <p>
                Bring the team, the plan, and the engineering context together.
              </p>
            </div>
            <Link className="btn" href="/signup">
              <Plus size={17} />
              Create your workspace
            </Link>
          </section>
          <footer className="footer">
            <span>
              © {new Date().getFullYear()} Avera. Built for development teams.
            </span>
            <div className="row wrap">
              <Link href="/tutorials">Tutorials</Link>
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
            </div>
          </footer>
        </div>
      </main>
    </>
  );
}
