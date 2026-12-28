import { Check, Code2, Flag, Layers, Lightbulb } from "lucide-react";
export function WorkflowPreview({ stage = 0 }: { stage?: number }) {
  return (
    <div className="preview-window">
      <div className="preview-bar">
        <div className="row">
          <Layers size={15} />
          Luma /{" "}
          {
            [
              "Technical proposal",
              "Project scope",
              "Sprint board",
              "Release readiness",
            ][stage]
          }
        </div>
        <span className="window-dots">
          <i />
          <i />
          <i />
        </span>
      </div>
      <div className="preview-content">
        {stage === 0 ? (
          <>
            <div className="row between" style={{ marginBottom: 20 }}>
              <span className="tag purple">Platform engineering</span>
              <span className="tag">In review</span>
            </div>
            <h3>
              One project intake.
              <br />A clearer starting point.
            </h3>
            <p>Define the problem before committing to the build.</p>
            <div className="proposal-excerpt">
              <strong>The proposal</strong>
              <p>
                Unify project requests so engineering can review scope,
                dependencies, and ownership before work enters a sprint.
              </p>
            </div>
            <div className="preview-kv">
              <span className="row">
                <Lightbulb size={15} />
                Product + Engineering
              </span>
              <span>Shared objective</span>
            </div>
          </>
        ) : stage === 1 ? (
          <>
            <div className="row between" style={{ marginBottom: 19 }}>
              <span className="project-icon">
                <Flag size={22} />
              </span>
              <span className="tag green">On track</span>
            </div>
            <h3>Platform v1.0</h3>
            <p>A shared scope for the next release.</p>
            <div style={{ marginTop: 18 }}>
              {[
                ["Project owner", "Alex Sullivan"],
                ["Target release", "January 8"],
                ["Milestone", "Core platform ready"],
              ].map(([t, v]) => (
                <div className="preview-kv" key={t}>
                  <span>{t}</span>
                  <strong>{v}</strong>
                </div>
              ))}
            </div>
          </>
        ) : stage === 2 ? (
          <>
            <div className="row between">
              <h3 style={{ margin: 0 }}>Sprint 12</h3>
              <span className="tag purple">Active sprint</span>
            </div>
            <p style={{ marginTop: 8 }}>Small tasks. Clear ownership.</p>
            <div className="mini-board">
              {[
                ["In progress", "Component library", "Project intake flow"],
                ["Done", "API contract review", "Architecture sign-off"],
              ].map(([t, ...items]) => (
                <div className="mini-column" key={t}>
                  <strong>{t}</strong>
                  {items.map((item, i) => (
                    <div className="mini-task" key={item}>
                      {item}
                      <small>{i ? "Product" : "Engineering"}</small>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="row between" style={{ marginBottom: 17 }}>
              <h3 style={{ margin: 0 }}>Release readiness</h3>
              <span className="tag purple">In review</span>
            </div>
            {[
              ["Architecture approved", "Complete"],
              ["API contract reviewed", "Complete"],
              ["Component checks", "Passing"],
              ["Release review", "Ready"],
            ].map(([t, v]) => (
              <div className="preview-kv" key={t}>
                <span className="row">
                  <Check size={15} />
                  {t}
                </span>
                <span className="tag green">{v}</span>
              </div>
            ))}
            <p style={{ marginTop: 16 }}>
              Every handoff carries the decision behind it.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
export function DeliveryMap() {
  return (
    <div className="delivery-map">
      <div className="map-heading">
        <strong>One connected delivery loop</strong>
        <span>
          <i className="status-dot" />
          Platform engineering
        </span>
      </div>
      <svg viewBox="0 0 410 315" role="img" aria-labelledby="delivery-title">
        <title id="delivery-title">
          A connected workflow from planning through build, review, and release
        </title>
        <defs>
          <marker
            id="map-arrow"
            markerWidth="6"
            markerHeight="6"
            refX="5"
            refY="3"
            orient="auto"
          >
            <path d="M0 0 6 3 0 6" fill="none" stroke="#7c9fce" />
          </marker>
        </defs>
        <path
          className="map-line"
          d="M99 77H277M309 109V182M277 215H99"
          markerEnd="url(#map-arrow)"
        />
        <path
          className="map-line"
          strokeDasharray="4 5"
          d="M67 183V110"
          markerEnd="url(#map-arrow)"
        />
        {[
          {
            x: 67,
            y: 77,
            title: "Plan",
            sub: "Scope and ownership",
            Icon: Flag,
          },
          { x: 309, y: 77, title: "Build", sub: "Code", Icon: Code2 },
          {
            x: 309,
            y: 215,
            title: "Review",
            sub: "Decisions in context",
            Icon: Check,
          },
          {
            x: 67,
            y: 215,
            title: "Release",
            sub: "Shared visibility",
            Icon: Layers,
          },
        ].map(({ x, y, title, sub, Icon }, i) => (
          <g key={title}>
            <circle
              className={`map-node${i === 1 ? " active" : ""}`}
              cx={x}
              cy={y}
              r="31"
            />
            <g
              transform={`translate(${x - 12} ${y - 12})`}
              className="map-icon"
            >
              <Icon size={24} />
            </g>
            <text
              className="map-label"
              x={i === 1 ? 350 : i === 0 ? 111 : i === 2 ? 181 : 37}
              y={i === 0 ? 52 : i === 1 ? 75 : i === 2 ? 247 : 268}
            >
              {title}
            </text>
            <text
              className="map-sub"
              x={i === 1 ? 350 : i === 0 ? 111 : i === 2 ? 181 : 37}
              y={i === 0 ? 67 : i === 1 ? 90 : i === 2 ? 263 : 284}
            >
              {sub}
            </text>
          </g>
        ))}
        <text className="map-sub" x="154" y="150">
          One team. Shared context.
        </text>
      </svg>
      <p className="map-caption">
        Planning, code, and decisions stay connected as work moves forward.
      </p>
    </div>
  );
}
