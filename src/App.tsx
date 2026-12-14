import { useMemo, useState } from "react";
import {
  Button,
  TextInput,
  Checkbox,
  Tag,
  InlineNotification,
  ProgressBar,
  Search,
  Dropdown,
  Tile,
  Toggle,
  CodeSnippet,
} from "@carbon/react";
import "./App.css";

type Case = {
  id: string;
  title: string;
  component: string;
  variant: string;
  structural: string;
  functional: string;
  expected: string;
  note: string;
};
const cases: Case[] = [
  {
    id: "P01",
    title: "Carbon Button — expected implementation",
    component: "Button",
    variant: "Carbon component",
    structural: "Compliant",
    functional: "Equivalent",
    expected: "Compliant + equivalent",
    note: "Uses the Carbon Button component and preserves click behavior.",
  },
  {
    id: "P02",
    title: "Native button — behavior preserved",
    component: "Button",
    variant: "Native HTML",
    structural: "Violation",
    functional: "Equivalent",
    expected: "Functionally equivalent",
    note: "Native button preserves behavior but does not use the required Carbon component.",
  },
  {
    id: "P03",
    title: "Button — click behavior deviation",
    component: "Button",
    variant: "Native HTML",
    structural: "Violation",
    functional: "Not equivalent",
    expected: "Violation",
    note: "Click interaction does not produce the expected result.",
  },
  {
    id: "P04",
    title: "Carbon TextInput — expected implementation",
    component: "TextInput",
    variant: "Carbon component",
    structural: "Compliant",
    functional: "Equivalent",
    expected: "Compliant + equivalent",
    note: "Carbon TextInput accepts and retains typed input.",
  },
  {
    id: "P05",
    title: "Native input — behavior preserved",
    component: "TextInput",
    variant: "Native HTML",
    structural: "Violation",
    functional: "Equivalent",
    expected: "Functionally equivalent",
    note: "Native input works but bypasses the prescribed Carbon component.",
  },
  {
    id: "P06",
    title: "TextInput — value retention deviation",
    component: "TextInput",
    variant: "Carbon component",
    structural: "Compliant",
    functional: "Not equivalent",
    expected: "Violation",
    note: "Input value is not retained as required.",
  },
  {
    id: "P07",
    title: "Carbon Checkbox — expected implementation",
    component: "Checkbox",
    variant: "Carbon component",
    structural: "Compliant",
    functional: "Equivalent",
    expected: "Compliant + equivalent",
    note: "Checkbox state changes when selected.",
  },
  {
    id: "P08",
    title: "Native checkbox — behavior preserved",
    component: "Checkbox",
    variant: "Native HTML",
    structural: "Violation",
    functional: "Equivalent",
    expected: "Functionally equivalent",
    note: "Native checkbox toggles correctly but does not use Carbon.",
  },
  {
    id: "P09",
    title: "Checkbox — state change deviation",
    component: "Checkbox",
    variant: "Carbon component",
    structural: "Compliant",
    functional: "Not equivalent",
    expected: "Violation",
    note: "Checkbox cannot change to the selected state.",
  },
];
const nav = [
  { label: "Overview", icon: "◫" },
  { label: "Pilot cases", icon: "▦" },
  { label: "Evaluation", icon: "⌁" },
  { label: "Component playground", icon: "▣" },
  { label: "Rulebook", icon: "≡" },
];
function PilotView({ pilotCase }: { pilotCase: string }) {
  const [message, setMessage] = useState("");
  const [username, setUsername] = useState("");
  const [checked, setChecked] = useState(false);
  const isNative =
    pilotCase === "P02" ||
    pilotCase === "P03" ||
    pilotCase === "P05" ||
    pilotCase === "P08";
  return (
    <main className="pilot-page">
      <Tag type="blue">Pilot test · {pilotCase}</Tag>
      <h1>Carbon Design System Test</h1>
      <p>Testing reusable enterprise UI components.</p>
      <Tile className="pilot-tile">
        <h3>Button interaction</h3>
        {isNative ? (
          <button
            className="native-submit"
            onClick={() => pilotCase !== "P03" && setMessage("Button clicked!")}
          >
            Submit
          </button>
        ) : (
          <Button onClick={() => setMessage("Button clicked!")}>Submit</Button>
        )}
        {message && <p role="status">{message}</p>}
        <div className="pilot-field">
          {pilotCase === "P05" ? (
            <>
              <label htmlFor="username">Username</label>
              <input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
              />
            </>
          ) : (
            <TextInput
              id="username"
              labelText="Username"
              placeholder="Enter your username"
              value={pilotCase === "P06" ? "" : username}
              onChange={(e) =>
                pilotCase !== "P06" && setUsername(e.target.value)
              }
            />
          )}
        </div>
        <div className="pilot-field">
          {pilotCase === "P08" ? (
            <>
              <input
                id="terms-checkbox"
                type="checkbox"
                checked={checked}
                onChange={(e) => setChecked(e.target.checked)}
              />
              <label htmlFor="terms-checkbox">
                Accept terms and conditions
              </label>
            </>
          ) : (
            <Checkbox
              id="terms-checkbox"
              labelText="Accept terms and conditions"
              checked={pilotCase === "P09" ? false : checked}
              onChange={(_, d) => pilotCase !== "P09" && setChecked(d.checked)}
            />
          )}
        </div>
        <InlineNotification
          kind="info"
          title="Test context"
          subtitle={`Case ${pilotCase}: ${
            cases.find((c) => c.id === pilotCase)?.note ??
            "Pilot component test."
          }`}
          lowContrast
          hideCloseButton
        />
      </Tile>
      <Button kind="tertiary" onClick={() => (window.location.href = "/")}>
        Back to dashboard
      </Button>
    </main>
  );
}
function App() {
  const params = new URLSearchParams(window.location.search);
  const pilotCase = params.get("case");
  const [active, setActive] = useState("Overview");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState("P01");
  const [playName, setPlayName] = useState("");
  const [playChecked, setPlayChecked] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const filtered = useMemo(
    () =>
      cases.filter(
        (c) =>
          `${c.id} ${c.title} ${c.component} ${c.variant}`
            .toLowerCase()
            .includes(search.toLowerCase()) &&
          (filter === "All" || c.component === filter)
      ),
    [search, filter]
  );
  if (pilotCase) return <PilotView pilotCase={pilotCase} />;
  const chosen = cases.find((c) => c.id === selected) ?? cases[0];
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">C</div>
          <div>
            <strong>CarbonCheck</strong>
            <small>RESEARCH WORKSPACE</small>
          </div>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav>
          {nav.map((item) => (
            <button
              key={item.label}
              className={`nav-item ${active === item.label ? "active" : ""}`}
              onClick={() => setActive(item.label)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
              {item.label === "Pilot cases" && (
                <span className="nav-count">09</span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="side-status">
            <span className="status-dot" />
            <div>
              <b>Pilot study</b>
              <small>9 cases · initial scope</small>
            </div>
          </div>
          <div className="user-profile">
            <div className="avatar">AK</div>
            <div>
              <b>Researcher</b>
              <small>Thesis workspace</small>
            </div>
            <span className="dots">···</span>
          </div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs">
            Workspace <span>/</span> <b>{active}</b>
          </div>
          <div className="top-actions">
            <span className="saved">
              <span className="status-dot" /> Local workspace
            </span>
            <Button
              kind="ghost"
              size="sm"
              onClick={() => setActive("Rulebook")}
            >
              View rulebook ↗
            </Button>
          </div>
        </header>
        <div className="content-area">
          {active === "Overview" && (
            <>
              <section className="page-heading">
                <div>
                  <div className="eyebrow">
                    DESIGN-SYSTEM COMPLIANCE · PILOT
                  </div>
                  <h1>Evaluation overview</h1>
                  <p>
                    Understand when AI-generated frontend code follows Carbon
                    rules—and when different implementations still behave
                    equivalently.
                  </p>
                </div>
                <Button onClick={() => setActive("Pilot cases")}>
                  Explore pilot cases <span className="button-arrow">→</span>
                </Button>
              </section>
              <div className="hero-banner">
                <div className="hero-copy">
                  <Tag type="blue">PILOT EXPERIMENT</Tag>
                  <h2>Look beyond the markup.</h2>
                  <p>
                    Separate structural compliance from functional equivalence
                    to reduce false-positive violations.
                  </p>
                  <Button
                    kind="tertiary"
                    onClick={() => setActive("Evaluation")}
                  >
                    Explore evaluation method ↗
                  </Button>
                </div>
                <div className="hero-art">
                  <div className="art-ring ring-one" />
                  <div className="art-ring ring-two" />
                  <div className="art-core">
                    ƒ<span>UI</span>
                  </div>
                  <div className="art-chip chip-one">
                    {`{ }`} <small>Structure</small>
                  </div>
                  <div className="art-chip chip-two">
                    ✓ <small>Behavior</small>
                  </div>
                  <div className="art-chip chip-three">
                    ⌘ <small>Rules</small>
                  </div>
                </div>
              </div>
              <section className="section-head">
                <div>
                  <h2>At a glance</h2>
                  <p>Current pilot snapshot</p>
                </div>
                <span className="updated-label">9 test cases in scope</span>
              </section>
              <div className="metric-grid">
                <Metric
                  label="Pilot cases"
                  value="09"
                  caption="Button, TextInput, Checkbox"
                  icon="▦"
                />
                <Metric
                  label="Structural precision"
                  value="75.0%"
                  caption="3 true positives · 1 false positive"
                  icon="⌁"
                  tone="blue"
                />
                <Metric
                  label="Recall"
                  value="100%"
                  caption="No missed violations in pilot"
                  icon="↗"
                  tone="green"
                />
                <Metric
                  label="False-positive rate"
                  value="16.7%"
                  caption="1 false positive among 6 negatives"
                  icon="!"
                  tone="orange"
                />
              </div>
              <div className="two-column">
                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Recent pilot cases</h3>
                      <p>Quick access to test examples</p>
                    </div>
                    <Button
                      kind="ghost"
                      size="sm"
                      onClick={() => setActive("Pilot cases")}
                    >
                      View all →
                    </Button>
                  </div>
                  <div className="case-list">
                    {cases.slice(0, 4).map((c) => (
                      <button
                        className="case-row"
                        key={c.id}
                        onClick={() => {
                          setSelected(c.id);
                          setActive("Pilot cases");
                        }}
                      >
                        <span className="case-id">{c.id}</span>
                        <span className="case-main">
                          <b>{c.title}</b>
                          <small>
                            {c.component} · {c.variant}
                          </small>
                        </span>
                        <Status text={c.structural} />
                        <span className="row-chevron">›</span>
                      </button>
                    ))}
                  </div>
                </section>
                <section className="panel method-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Evaluation pipeline</h3>
                      <p>Two signals, one decision</p>
                    </div>
                    <span className="mini-icon">⌁</span>
                  </div>
                  <div className="pipeline">
                    <PipelineStep
                      n="01"
                      title="Structural check"
                      text="Does the code use required Carbon components?"
                    />
                    <div className="pipeline-line" />
                    <PipelineStep
                      n="02"
                      title="Functional check"
                      text="Does the implementation preserve expected behavior?"
                    />
                    <div className="pipeline-line" />
                    <PipelineStep
                      n="03"
                      title="Combined assessment"
                      text="Violation · Equivalent · Uncertain"
                    />
                  </div>
                  <Button
                    kind="tertiary"
                    onClick={() => setActive("Evaluation")}
                  >
                    Read methodology →
                  </Button>
                </section>
              </div>
              <div className="disclaimer">
                <span>ⓘ</span>
                <p>
                  <b>Interpret pilot results with care.</b> The current sample
                  contains only nine cases. Metrics are preliminary and should
                  not be treated as evidence of general performance.
                </p>
              </div>
            </>
          )}
          {active === "Pilot cases" && (
            <>
              <section className="page-heading">
                <div>
                  <div className="eyebrow">EXPERIMENT DATASET</div>
                  <h1>Pilot cases</h1>
                  <p>
                    Inspect each implementation, its structural prediction, and
                    its functional evidence.
                  </p>
                </div>
                <Tag type="blue">9 cases</Tag>
              </section>
              <div className="filter-bar">
                <div className="search-box">
                  <Search
                    size="lg"
                    labelText="Search pilot cases"
                    placeholder="Search cases, components..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <Dropdown
                  id="component-filter"
                  titleText="Component"
                  label="All components"
                  items={["All", "Button", "TextInput", "Checkbox"]}
                  selectedItem={filter}
                  onChange={({ selectedItem }) =>
                    setFilter(selectedItem ?? "All")
                  }
                  size="lg"
                />
                <Button
                  kind="tertiary"
                  onClick={() => {
                    setSearch("");
                    setFilter("All");
                  }}
                >
                  Clear filters
                </Button>
              </div>
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>CASE</th>
                      <th>IMPLEMENTATION</th>
                      <th>COMPONENT</th>
                      <th>STRUCTURAL</th>
                      <th>FUNCTIONAL</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((c) => (
                      <tr
                        key={c.id}
                        className={selected === c.id ? "selected-row" : ""}
                        onClick={() => setSelected(c.id)}
                      >
                        <td>
                          <span className="case-id">{c.id}</span>
                        </td>
                        <td>
                          <b>{c.title}</b>
                          <small className="table-sub">{c.variant}</small>
                        </td>
                        <td>{c.component}</td>
                        <td>
                          <Status text={c.structural} />
                        </td>
                        <td>
                          <Status text={c.functional} />
                        </td>
                        <td>
                          <button
                            className="open-case"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelected(c.id);
                            }}
                          >
                            ›
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filtered.length === 0 && (
                  <div className="empty-state">
                    No cases match those filters.
                  </div>
                )}
              </div>
              <div className="detail-panel">
                <div>
                  <div className="eyebrow">SELECTED CASE · {chosen.id}</div>
                  <h3>{chosen.title}</h3>
                  <p>{chosen.note}</p>
                </div>
                <div className="detail-tags">
                  <Status text={chosen.structural} />
                  <Status text={chosen.functional} />
                  <Button
                    size="sm"
                    onClick={() => window.open(`/?case=${chosen.id}`, "_blank")}
                  >
                    Open test UI ↗
                  </Button>
                </div>
              </div>
            </>
          )}
          {active === "Evaluation" && (
            <>
              <section className="page-heading">
                <div>
                  <div className="eyebrow">METRICS & INTERPRETATION</div>
                  <h1>Evaluation results</h1>
                  <p>
                    Baseline structural evaluator metrics from the current
                    nine-case pilot.
                  </p>
                </div>
                <Tag type="warm-gray">Preliminary</Tag>
              </section>
              <div className="result-callout">
                <div className="result-symbol">i</div>
                <div>
                  <b>What these numbers say</b>
                  <p>
                    The evaluator found all labeled violations in this pilot,
                    but one compliant case was incorrectly flagged.
                    Functional-equivalence analysis is intended to identify such
                    cases—not to hide genuine behavioral failures.
                  </p>
                </div>
              </div>
              <div className="metric-grid eval-metrics">
                <Metric
                  label="True positives (TP)"
                  value="3"
                  caption="Violations correctly detected"
                  icon="✓"
                  tone="green"
                />
                <Metric
                  label="False positives (FP)"
                  value="1"
                  caption="Compliant case flagged"
                  icon="!"
                  tone="orange"
                />
                <Metric
                  label="True negatives (TN)"
                  value="5"
                  caption="Non-violations correctly classified"
                  icon="✓"
                />
                <Metric
                  label="False negatives (FN)"
                  value="0"
                  caption="Violations missed"
                  icon="—"
                  tone="blue"
                />
              </div>
              <div className="two-column">
                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Performance metrics</h3>
                      <p>Positive class = violation</p>
                    </div>
                  </div>
                  <div className="bar-metric">
                    <div>
                      <span>Precision</span>
                      <b>75.00%</b>
                    </div>
                    <ProgressBar
                      label="Precision"
                      value={75}
                      max={100}
                      hideLabel
                    />
                    <small>
                      3 of 4 predicted violations were true violations.
                    </small>
                  </div>
                  <div className="bar-metric">
                    <div>
                      <span>Recall</span>
                      <b>100.00%</b>
                    </div>
                    <ProgressBar
                      label="Recall"
                      value={100}
                      max={100}
                      hideLabel
                    />
                    <small>All 3 ground-truth violations were detected.</small>
                  </div>
                  <div className="bar-metric">
                    <div>
                      <span>False-positive rate</span>
                      <b>16.67%</b>
                    </div>
                    <ProgressBar
                      label="False-positive rate"
                      value={16.67}
                      max={100}
                      hideLabel
                    />
                    <small>1 of 6 ground-truth negatives was flagged.</small>
                  </div>
                  <div className="bar-metric">
                    <div>
                      <span>False-negative rate</span>
                      <b>0.00%</b>
                    </div>
                    <ProgressBar
                      label="False-negative rate"
                      value={0}
                      max={100}
                      hideLabel
                    />
                    <small>
                      No ground-truth violations were missed in this sample.
                    </small>
                  </div>
                </section>
                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Confusion matrix</h3>
                      <p>Structural evaluator</p>
                    </div>
                  </div>
                  <div className="confusion-grid">
                    <div className="matrix-empty" />
                    <div className="matrix-label">Predicted violation</div>
                    <div className="matrix-label">Predicted compliant</div>
                    <div className="matrix-label row-label">
                      Actual violation
                    </div>
                    <div className="matrix-cell true">
                      TP <strong>3</strong>
                    </div>
                    <div className="matrix-cell false">
                      FN <strong>0</strong>
                    </div>
                    <div className="matrix-label row-label">
                      Actual compliant
                    </div>
                    <div className="matrix-cell false">
                      FP <strong>1</strong>
                    </div>
                    <div className="matrix-cell true">
                      TN <strong>5</strong>
                    </div>
                  </div>
                  <div className="matrix-legend">
                    <span>■ Correct classification</span>
                    <span>■ Misclassification</span>
                  </div>
                </section>
              </div>
              <section className="panel next-steps">
                <h3>Recommended next steps</h3>
                <ul>
                  <li>
                    Compare structural-only predictions with
                    functional-equivalence-aware predictions.
                  </li>
                  <li>
                    Manually verify ground-truth labels independently before
                    reporting final metrics.
                  </li>
                  <li>
                    Expand the task set and repeat tests to assess robustness
                    beyond this pilot.
                  </li>
                </ul>
              </section>
            </>
          )}
          {active === "Component playground" && (
            <>
              <section className="page-heading">
                <div>
                  <div className="eyebrow">INTERACTIVE DEMO</div>
                  <h1>Component playground</h1>
                  <p>
                    Try Carbon components in a small form and inspect the
                    resulting state.
                  </p>
                </div>
                <Tag type="green">Live preview</Tag>
              </section>
              <div className="playground-grid">
                <section className="panel playground-controls">
                  <div className="panel-heading">
                    <div>
                      <h3>Component configuration</h3>
                      <p>Change values to test behavior</p>
                    </div>
                  </div>
                  <TextInput
                    id="play-name"
                    labelText="TextInput · Name"
                    placeholder="Type something..."
                    value={playName}
                    onChange={(e) => setPlayName(e.target.value)}
                  />
                  <div className="control-description">
                    Current value: <code>{playName || "(empty string)"}</code>
                  </div>
                  <Checkbox
                    id="play-checkbox"
                    labelText="Checkbox · I agree to the test conditions"
                    checked={playChecked}
                    onChange={(_, d) => setPlayChecked(d.checked)}
                  />
                  <div className="control-description">
                    Checked state: <code>{String(playChecked)}</code>
                  </div>
                  <Button
                    onClick={() => setShowCode((v) => !v)}
                    kind="tertiary"
                  >
                    {showCode ? "Hide" : "Show"} implementation
                  </Button>
                  {showCode && (
                    <CodeSnippet
                      type="multi"
                      feedback="Copied"
                    >{`<TextInput id="name" labelText="Name" value={name} onChange={e => setName(e.target.value)} />\n<Checkbox id="agree" labelText="I agree" checked={checked} onChange={(_, data) => setChecked(data.checked)} />`}</CodeSnippet>
                  )}
                </section>
                <section className="panel preview-panel">
                  <div className="preview-top">
                    <span>PREVIEW</span>
                    <span className="live-dot" /> Live
                  </div>
                  <div className="preview-content">
                    <div className="preview-brand">
                      Carbon <span>components</span>
                    </div>
                    <h2>Example form</h2>
                    <p>
                      Use this preview to verify interaction and state changes.
                    </p>
                    <TextInput
                      id="preview-name"
                      labelText="Name"
                      placeholder="Enter your name"
                      value={playName}
                      onChange={(e) => setPlayName(e.target.value)}
                    />
                    <Checkbox
                      id="preview-agree"
                      labelText="I agree to the test conditions"
                      checked={playChecked}
                      onChange={(_, d) => setPlayChecked(d.checked)}
                    />
                    <Button onClick={() => setShowCode(true)}>
                      Inspect implementation
                    </Button>
                    <div className="preview-state">
                      <b>State snapshot</b>
                      <span>Name: {playName || "—"}</span>
                      <span>Accepted: {playChecked ? "true" : "false"}</span>
                    </div>
                  </div>
                </section>
              </div>
            </>
          )}
          {active === "Rulebook" && (
            <>
              <section className="page-heading">
                <div>
                  <div className="eyebrow">REFERENCE & SCOPE</div>
                  <h1>Design-system rulebook</h1>
                  <p>
                    Rules used to assess component usage and behavior in the
                    pilot.
                  </p>
                </div>
                <Tag type="blue">Carbon React 1.119.0</Tag>
              </section>
              <div className="rule-grid">
                <RuleCard
                  number="01"
                  title="Component scope"
                  tag="3 components"
                  text="Initial pilot scope covers Button, TextInput, and Checkbox from @carbon/react."
                />
                <RuleCard
                  number="02"
                  title="Structural rules"
                  tag="Implementation"
                  text="Required Carbon components should be used instead of native HTML substitutes when specified by the task."
                />
                <RuleCard
                  number="03"
                  title="Behavioral requirements"
                  tag="Interaction"
                  text="Expected interactions must work: button click response, text input retention, and checkbox state changes."
                />
                <RuleCard
                  number="04"
                  title="Functional equivalence"
                  tag="Evaluation"
                  text="A structurally different implementation may preserve behavior. Record structural compliance and functional equivalence separately."
                />
                <RuleCard
                  number="05"
                  title="Ground truth"
                  tag="Quality control"
                  text="Labels must be reviewed independently. Automated browser test outcomes alone do not establish ground truth."
                />
                <RuleCard
                  number="06"
                  title="Scope limitations"
                  tag="Research note"
                  text="The pilot is small and limited to three components; results do not establish general performance across arbitrary interfaces."
                />
              </div>
              <div className="disclaimer">
                <span>ⓘ</span>
                <p>
                  <b>Research note.</b> These summaries reflect the current
                  pilot scope. Consult the project documentation for detailed
                  rule definitions and evidence.
                </p>
              </div>
            </>
          )}
        </div>
        <footer className="footer">
          <span>
            CarbonCheck <span className="footer-dot">·</span> Research prototype
          </span>
          <span>
            IBM Carbon Design System <span className="footer-dot">·</span> Pilot
            v0.1
          </span>
        </footer>
      </main>
    </div>
  );
}
function Metric({
  label,
  value,
  caption,
  icon,
  tone = "",
}: {
  label: string;
  value: string;
  caption: string;
  icon: string;
  tone?: string;
}) {
  return (
    <div className="metric-card">
      <div className="metric-top">
        <span>{label}</span>
        <span className={`metric-icon ${tone}`}>{icon}</span>
      </div>
      <strong className="metric-value">{value}</strong>
      <small>{caption}</small>
    </div>
  );
}
function Status({ text }: { text: string }) {
  let type = "gray";
  if (text === "Compliant" || text === "Equivalent") type = "green";
  if (text === "Violation" || text === "Not equivalent") type = "red";
  if (text === "Functionally equivalent") type = "blue";
  return <Tag type={type as "gray" | "green" | "red" | "blue"}>{text}</Tag>;
}
function PipelineStep({
  n,
  title,
  text,
}: {
  n: string;
  title: string;
  text: string;
}) {
  return (
    <div className="pipeline-step">
      <span>{n}</span>
      <div>
        <b>{title}</b>
        <small>{text}</small>
      </div>
    </div>
  );
}
function RuleCard({
  number,
  title,
  tag,
  text,
}: {
  number: string;
  title: string;
  tag: string;
  text: string;
}) {
  return (
    <article className="rule-card">
      <div className="rule-card-top">
        <span>{number}</span>
        <Tag type="cool-gray">{tag}</Tag>
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
      <div className="rule-card-bottom">
        Rulebook reference <span>↗</span>
      </div>
    </article>
  );
}
export default App;
