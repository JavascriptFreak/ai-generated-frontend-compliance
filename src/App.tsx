
import { useState } from 'react';
import {
  Button,
  Checkbox,
  TextInput,
  Tag,
  Tile,
  InlineNotification,
} from '@carbon/react';
import './App.css';

const pilotCases = [
  { id: 'P01', component: 'Button', result: 'Violation', functional: 'Equivalent' },
  { id: 'P02', component: 'TextInput', result: 'Violation', functional: 'Equivalent' },
  { id: 'P03', component: 'Checkbox', result: 'Violation', functional: 'Not equivalent' },
  { id: 'P04', component: 'Button', result: 'Compliant', functional: 'Equivalent' },
  { id: 'P05', component: 'TextInput', result: 'Compliant', functional: 'Equivalent' },
  { id: 'P06', component: 'Checkbox', result: 'Compliant', functional: 'Equivalent' },
  { id: 'P07', component: 'Button', result: 'Compliant', functional: 'Equivalent' },
  { id: 'P08', component: 'TextInput', result: 'Compliant', functional: 'Equivalent' },
  { id: 'P09', component: 'Checkbox', result: 'Compliant', functional: 'Equivalent' },
];

function App() {
  const [selectedCase, setSelectedCase] = useState('P01');
  const [filter, setFilter] = useState('All');
  const [username, setUsername] = useState('');
  const [checked, setChecked] = useState(false);

  const selected = pilotCases.find((item) => item.id === selectedCase)!;
  const filteredCases =
    filter === 'All'
      ? pilotCases
      : pilotCases.filter((item) => item.component === filter);

  return (
    <main className="app">
      <header className="page-header">
        <div>
          <p className="eyebrow">MASTER'S THESIS · RESEARCH PROTOTYPE</p>
          <h1>Design-System Compliance Evaluation</h1>
          <p className="subtitle">
            Evaluating structural compliance and functional equivalence in
            AI-generated frontend code.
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
          <span className="summary-label">Evaluation signals</span>
          <strong>2</strong>
          <span className="muted">Structure and behavior</span>
        </Tile>
      </section>

      <section className="content-grid">
        <Tile className="panel">
          <div className="section-heading">
            <div>
              <h2>Pilot cases</h2>
              <p>Select a case to inspect its evaluation labels.</p>
            </div>
            <label className="filter-control">
              <span>Component</span>
              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
              >
                <option>All</option>
                <option>Button</option>
                <option>TextInput</option>
                <option>Checkbox</option>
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
                onClick={() => setSelectedCase(item.id)}
              >
                <span className="case-id">{item.id}</span>
                <span className="case-component">{item.component}</span>
                <span className="case-result">
                  {item.result === 'Violation' ? (
                    <Tag type="red">Violation</Tag>
                  ) : (
                    <Tag type="green">Compliant</Tag>
                  )}
                </span>
              </button>
            ))}
          </div>
        </Tile>

        <Tile className="panel detail-panel">
          <p className="eyebrow">SELECTED CASE</p>
          <h2>{selected.id} · {selected.component}</h2>
          <p className="muted">
            Structural and functional evaluation labels for this pilot case.
          </p>

          <div className="detail-item">
            <span>Structural evaluation</span>
            {selected.result === 'Violation' ? (
              <Tag type="red">{selected.result}</Tag>
            ) : (
              <Tag type="green">{selected.result}</Tag>
            )}
          </div>

          <div className="detail-item">
            <span>Functional evaluation</span>
            <Tag type={selected.functional === 'Equivalent' ? 'green' : 'warm-gray'}>
              {selected.functional}
            </Tag>
          </div>

          <div className="research-note">
            <strong>Research focus</strong>
            <p>
              Structural differences do not automatically mean that the
              generated implementation behaves incorrectly. Both signals
              should be evaluated separately.
            </p>
          </div>
        </Tile>
      </section>

      <section className="content-grid lower-grid">
        <Tile className="panel">
          <h2>Component preview</h2>
          <p className="muted">
            Example Carbon controls for checking basic interaction behavior.
          </p>

          <div className="preview-form">
            <TextInput
              id="preview-username"
              labelText="Username"
              placeholder="Enter a username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />

            <Checkbox
              id="preview-checkbox"
              labelText="I confirm the entered information"
              checked={checked}
              onChange={(_, data) => setChecked(data.checked)}
            />

            <Button
              onClick={() =>
                window.alert(
                  `Username: ${username || '(empty)'}\nConfirmed: ${
                    checked ? 'Yes' : 'No'
                  }`
                )
              }
            >
              Test interaction
            </Button>
          </div>
        </Tile>

        <Tile className="panel">
          <h2>Baseline evaluation metrics</h2>
          <p className="muted">
            Current pilot results · positive class: violation
          </p>

          <div className="metric-list">
            <div className="metric-row">
              <span>Precision</span><strong>75.00%</strong>
            </div>
            <div className="metric-row">
              <span>Recall</span><strong>100.00%</strong>
            </div>
            <div className="metric-row">
              <span>False-positive rate</span><strong>16.67%</strong>
            </div>
            <div className="metric-row">
              <span>False-negative rate</span><strong>0.00%</strong>
            </div>
          </div>

          <InlineNotification
            kind="warning"
            lowContrast
            hideCloseButton
            title="Preliminary results"
            subtitle="These metrics describe the current structural evaluator; they do not yet demonstrate an improvement from functional-equivalence-aware evaluation."
          />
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
