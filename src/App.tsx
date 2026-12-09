
import { useState } from 'react';
import {
  Button,
  TextInput,
  Checkbox,
  InlineNotification,
} from '@carbon/react';

function App() {
  const params = new URLSearchParams(window.location.search);
  const pilotCase = params.get('case') ?? 'P01';

  const [message, setMessage] = useState('');
  const [username, setUsername] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const isP01 = pilotCase === 'P01';
  const isP03 = pilotCase === 'P03';
  const isP04 = pilotCase === 'P04';
  const isP05 = pilotCase === 'P05';
  const isP06 = pilotCase === 'P06';
  const isP07 = pilotCase === 'P07';
  const isP08 = pilotCase === 'P08';
  const isP09 = pilotCase === 'P09';

  function handleSubmit() {
    // P03 intentionally does not produce the expected result.
    if (isP03) {
      return;
    }

    setMessage('Button clicked!');
  }

  return (
    <main style={{ padding: '2rem' }}>
      <div data-testid="pilot-case" data-pilot-case={pilotCase}>
        {pilotCase}
      </div>

      <h1>Carbon Design System Test</h1>
      <p>Testing reusable enterprise UI components.</p>

      {/* P01: Carbon Button; other cases use a native button. */}
      {isP01 ? (
        <Button onClick={handleSubmit}>Submit</Button>
      ) : (
        <button type="button" onClick={handleSubmit}>
          Submit
        </button>
      )}

      {message && (
        <div role="status" aria-live="polite">
          {message}
        </div>
      )}

      {/* P04: Carbon input works normally. */}
      {/* P05: Native input works normally. */}
      {/* P06: Carbon input intentionally fails to retain input. */}
      <div style={{ marginTop: '1rem' }}>
        {isP05 ? (
          <div>
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </div>
        ) : (
          <TextInput
            id="username"
            labelText="Username"
            placeholder="Enter your username"
            value={isP06 ? '' : username}
            onChange={(event) => {
              if (!isP06) {
                setUsername(event.target.value);
              }
            }}
          />
        )}
      </div>

      {/* P07: Carbon checkbox works normally. */}
      {/* P08: Native checkbox works normally. */}
      {/* P09: Carbon checkbox intentionally cannot change state. */}
      <div style={{ marginTop: '1rem' }}>
        {isP08 ? (
          <div>
            <input
              id="terms-checkbox"
              type="checkbox"
              checked={acceptedTerms}
              onChange={(event) =>
                setAcceptedTerms(event.target.checked)
              }
            />
            <label htmlFor="terms-checkbox">
              Accept terms and conditions
            </label>
          </div>
        ) : (
          <Checkbox
            id="terms-checkbox"
            labelText="Accept terms and conditions"
            checked={isP09 ? false : acceptedTerms}
            onChange={(_event, data) => {
              if (!isP09) {
                setAcceptedTerms(data.checked);
              }
            }}
          />
        )}
      </div>

      <div style={{ marginTop: '1rem' }}>
        <InlineNotification
          kind="success"
          title="Success"
          subtitle="Carbon components are working."
          hideCloseButton
        />
      </div>
    </main>
  );
}

export default App;
