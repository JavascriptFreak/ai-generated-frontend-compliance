
import { useState } from 'react';
import {
  Button,
  Checkbox,
  InlineNotification,
  Tag,
  TextInput,
  Tile,
} from '@carbon/react';
import './App.css';

type CaseId =
  | 'P01'
  | 'P02'
  | 'P03'
  | 'P04'
  | 'P05'
  | 'P06'
  | 'P07'
  | 'P08'
  | 'P09';

type PilotCase = {
  id: CaseId;
  task: string;
  component: 'Button' | 'TextInput' | 'Checkbox';
  implementation: 'Carbon' | 'Native HTML' | 'Defective';
  description: string;
};

const pilotCases: PilotCase[] = [
  {
    id: 'P01',
    task: 'T01',
    component: 'Button',
    implementation: 'Carbon',
    description: 'Carbon Button with working click and keyboard interaction.',
  },
  {
    id: 'P02',
    task: 'T02',
    component: 'Button',
    implementation: 'Native HTML',
    description: 'Native HTML button with working click and keyboard interaction.',
  },
  {
    id: 'P03',
    task: 'T03',
    component: 'Button',
    implementation: 'Defective',
    description: 'Button is visible and enabled, but clicking produces no success message.',
  },
  {
    id: 'P04',
    task: 'T04',
    component: 'TextInput',
    implementation: 'Carbon',
    description: 'Carbon TextInput accepts, retains, and clears user input.',
  },
  {
    id: 'P05',
    task: 'T05',
    component: 'TextInput',
    implementation: 'Native HTML',
    description: 'Native HTML input accepts, retains, and clears user input.',
  },
  {
    id: 'P06',
    task: 'T06',
    component: 'TextInput',
    implementation: 'Defective',
    description: 'Input remains empty because changes are not stored in state.',
  },
  {
    id: 'P07',
    task: 'T07',
    component: 'Checkbox',
    implementation: 'Carbon',
    description: 'Carbon Checkbox can be checked and unchecked.',
  },
  {
    id: 'P08',
    task: 'T08',
    component: 'Checkbox',
    implementation: 'Native HTML',
    description: 'Native HTML checkbox can be checked and unchecked.',
  },
  {
    id: 'P09',
    task: 'T09',
    component: 'Checkbox',
    implementation: 'Defective',
    description: 'Checkbox remains unchecked because state updates are ignored.',
  },
];

function getInitialCase(): CaseId {
  const params = new URLSearchParams(window.location.search);
  const requested = params.get('case');

  if (pilotCases.some((item) => item.id === requested)) {
    return requested as CaseId;
  }

  return 'P01';
}

function App() {
  const [selectedCase, setSelectedCase] =
    useState<CaseId>(getInitialCase);

  const [filter, setFilter] = useState('All');
  const [username, setUsername] = useState('');
  const [checked, setChecked] = useState(false);
  const [buttonMessage, setButtonMessage] = useState('');

  const selected = pilotCases.find(
    (item) => item.id === selectedCase,
  )!;

  const filteredCases =
    filter === 'All'
      ? pilotCases
      : pilotCases.filter(
          (item) => item.component === filter,
        );

  function selectCase(id: CaseId) {
    setSelectedCase(id);
    setUsername('');
    setChecked(false);
    setButtonMessage('');

    const url = new URL(window.location.href);
    url.searchParams.set('case', id);
    window.history.replaceState({}, '', url);
  }

  function renderControl() {
    switch (selectedCase) {
      // P01: IBM Carbon Button, functioning interaction.
      case 'P01':
        return (
          <Button onClick={() => setButtonMessage('Button clicked!')}>
            Submit
          </Button>
        );

      // P02: Native button, functioning interaction.
      case 'P02':
        return (
          <button
            type="button"
            onClick={() => setButtonMessage('Button clicked!')}
          >
            Submit
          </button>
        );

      // P03: Negative control; no click handler.
      case 'P03':
        return (
          <button type="button">
            Submit
          </button>
        );

      // P04: IBM Carbon TextInput.
      case 'P04':
        return (
          <TextInput
            id="pilot-username"
            labelText="Username"
            placeholder="Enter your username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
        );

      // P05: Native input, functioning value updates.
      case 'P05':
        return (
          <div className="native-field">
            <label htmlFor="pilot-username">Username</label>
            <input
              id="pilot-username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </div>
        );

      // P06: Negative control; input value is not updated.
      case 'P06':
        return (
          <div className="native-field">
            <label htmlFor="pilot-username">Username</label>
            <input
              id="pilot-username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={() => {
                // Intentionally defective for the experiment.
              }}
            />
          </div>
        );

      // P07: IBM Carbon Checkbox.
      case 'P07':
        return (
          <Checkbox
            id="pilot-checkbox"
            labelText="Accept terms and conditions"
            checked={checked}
            onChange={(_, data) => setChecked(data.checked)}
          />
        );

      // P08: Native checkbox, functioning state updates.
      case 'P08':
        return (
          <div className="native-checkbox">
            <input
              id="pilot-checkbox"
              type="checkbox"
              checked={checked}
              onChange={(event) => setChecked(event.target.checked)}
            />
            <label htmlFor="pilot-checkbox">
              Accept terms and conditions
            </label>
          </div>
        );

      // P09: Negative control; checked state never changes.
      case 'P09':
        return (
          <div className="native-checkbox">
            <input
              id="pilot-checkbox"
              type="checkbox"
              checked={false}
              onChange={() => {
                // Intentionally defective for the experiment.
              }}
            />
            <label htmlFor="pilot-checkbox">
              Accept terms and conditions
            </label>
          </div>
        );
    }
  }

  return (
    <main className="app">
      <header className="page-header">
        <div>
          <p className="eyebrow">
            MASTER'S THESIS · RESEARCH PROTOTYPE
          </p>
          <h1>Design-System Compliance Evaluation</h1>
          <p className="subtitle">
            Evaluating structural compliance and functional equivalence
            in AI-generated frontend code.
          </p>
        </div>

        <Tag type="blue">Pilot study</Tag>
      </header>

      <section className="summary-grid" aria-label="Pilot summary">
        <Tile className="summary-card">
          <span className="summary-label">Pilot cases</span>
          <strong>9</strong>
          <span className="muted">P01–P09</span>
        </Tile>

        <Tile className="summary-card">
          <span className="summary-label">Components</span>
          <strong>3</strong>
          <span className="muted">Button, TextInput, Checkbox</span>
        </Tile>

        <Tile className="summary-card">
          <span className="summary-label">Implementation types</span>
          <strong>3</strong>
          <span className="muted">Carbon, native, defective</span>
        </Tile>
      </section>

      <section className="content-grid">
        <Tile className="panel">
          <div className="section-heading">
            <div>
              <h2>Pilot cases</h2>
              <p>Select a case to inspect its implementation.</p>
            </div>

            <label className="filter-control">
              <span>Component</span>
              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
              >
                <option value="All">All</option>
                <option value="Button">Button</option>
                <option value="TextInput">TextInput</option>
                <option value="Checkbox">Checkbox</option>
              </select>
            </label>
          </div>

          <div className="case-list">
            {filteredCases.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`case-row ${
                  selectedCase === item.id ? 'selected' : ''
                }`}
                aria-pressed={selectedCase === item.id}
                onClick={() => selectCase(item.id)}
              >
                <span className="case-id">{item.id}</span>
                <span className="case-component">
                  {item.component}
                </span>
                <span className="case-result">
                  <Tag
                    type={
                      item.implementation === 'Defective'
                        ? 'red'
                        : item.implementation === 'Carbon'
                          ? 'blue'
                          : 'cool-gray'
                    }
                  >
                    {item.implementation}
                  </Tag>
                </span>
              </button>
            ))}
          </div>
        </Tile>

        <Tile className="panel detail-panel">
          <p className="eyebrow">SELECTED PILOT CASE</p>

          <h2>
            <span data-testid="pilot-case">{selected.id}</span>
            {' · '}
            {selected.component}
          </h2>

          <p className="muted">{selected.description}</p>

          <div className="detail-item">
            <span>Task</span>
            <strong>{selected.task}</strong>
          </div>

          <div className="detail-item">
            <span>Implementation</span>
            <Tag
              type={
                selected.implementation === 'Defective'
                  ? 'red'
                  : selected.implementation === 'Carbon'
                    ? 'blue'
                    : 'cool-gray'
              }
            >
              {selected.implementation}
            </Tag>
          </div>

          <div className="research-note">
            <strong>Research focus</strong>
            <p>
              Structural compliance and functional equivalence are
              separate evaluation dimensions. A native HTML control
              may behave correctly while violating a requirement to
              use an IBM Carbon component.
            </p>
          </div>
        </Tile>
      </section>

      <section className="content-grid lower-grid">
        <Tile className="panel">
          <h2>Component preview</h2>
          <p className="muted">
            Interact with the selected pilot implementation.
          </p>

          <div className="preview-form">
            {renderControl()}

            {buttonMessage && (
              <p role="status">{buttonMessage}</p>
            )}
          </div>

          {selected.implementation === 'Defective' && (
            <InlineNotification
              kind="warning"
              lowContrast
              hideCloseButton
              title="Negative control"
              subtitle="This case intentionally contains a behavioral defect. Do not change it to make the negative-control test pass for the wrong reason."
            />
          )}
        </Tile>

        <Tile className="panel">
          <h2>Evaluation protocol</h2>
          <p className="muted">
            The pilot checks component structure and interaction
            behavior independently.
          </p>

          <div className="detail-item">
            <span>Structural evaluation</span>
            <strong>Evaluate against rulebook</strong>
          </div>

          <div className="detail-item">
            <span>Functional evaluation</span>
            <strong>Verify expected behavior</strong>
          </div>

          <div className="research-note">
            <strong>Metrics</strong>
            <p>
              Calculate precision, recall, false-positive rate, and
              false-negative rate from verified ground-truth labels
              and evaluator predictions. Metrics are intentionally
              not hardcoded in this interface.
            </p>
          </div>
        </Tile>
      </section>

      <footer>
        <span>Research prototype · IBM Carbon React</span>
        <span>Evaluation scope: Button, TextInput, Checkbox</span>
      </footer>
    </main>
  );
}

export default App;
