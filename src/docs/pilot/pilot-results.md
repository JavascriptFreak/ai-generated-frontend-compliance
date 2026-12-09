# Pilot Experiment Results

## 1. Purpose

This document records the results of the initial pilot experiment for evaluating design-system compliance in AI-generated frontend code using IBM Carbon React components.

The pilot compares:

1. **Structural-only baseline:** classifies implementations using predefined structural design-system rules.
2. **Functional-aware approach:** uses structural findings and functional-equivalence evidence to distinguish genuine design-system violations from structurally different implementations that preserve the required behaviour.

The pilot includes nine cases, P01–P09. Results must be based on independently established manual ground truth, actual evaluator outputs, and recorded browser-test evidence.

## 2. Experiment Status

**Overall status:** Pending execution and verification.

| Item | Status |
|---|---|
| Initial pilot scope | 9 cases (P01–P09) |
| Manual ground-truth labels | Pending verification |
| Structural-only predictions | Pending execution |
| Functional-aware predictions | Pending execution |
| Playwright browser tests | Pending successful execution |
| Evidence collection | Pending |
| Confusion matrices and metrics | Not yet calculated |

A failed or inconclusive browser test must not automatically be classified as a design-system violation. Browser-test outcomes and design-system classifications are recorded separately.

## 3. Results Table

Use the following labels consistently:

- **Ground-truth structural label:** `Compliant`, `Violation`, or `Pending`.
- **Ground-truth functional-equivalence label:** `Equivalent`, `Not equivalent`, or `Pending`.
- **Structural-only prediction:** `Compliant`, `Violation`, `Uncertain`, or `Pending`.
- **Functional-aware prediction:** `Compliant`, `Violation`, `Equivalent alternative`, `Uncertain`, or `Pending`.
- **Browser-test outcome:** `PASS`, `FAIL`, `INCONCLUSIVE`, `NOT RUN`, or `PENDING`.

The ground-truth labels must be established independently of both evaluators.

| Case | Ground-truth structural label | Ground-truth functional equivalence | Structural-only prediction | Functional-aware prediction | Browser-test outcome | Evidence path | Error or uncertainty reason |
|---|---|---|---|---|---|---|---|
| P01 | Pending | Pending | Pending | Pending | PASS | test-results/results.json | All recorded Playwright assertions passed. | [39m test([32m'P01 / T01 — required Carbon Button works'[39m[33m,[39m [36masync[39m ({ page }) [33m=>[39m {  [90m 4 \ | [39m   [36mawait[39m page[33m.[39mgoto([32m'/?case=P01'[39m)[33m;[39m [31m[1m>[22m[39m[90m 5 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByTestId([32m'pilot-case'[39m))[33m.[39mtoHaveText([32m'Pilot case: P01'[39m)[33m;[39m  [90m   \ | [39m                                                [31m[1m^[22m[39m  [90m 6 \ | [39m  [90m 7 \ | [39m   [36mconst[39m button [33m=[39m page[33m.[39mgetByRole([32m'button'[39m[33m,[39m { name[33m:[39m [32m'Submit'[39m[33m,[39m exact[33m:[39m [36mtrue[39m })[33m;[39m  [90m 8 \ | [39m   [36mawait[39m expect(button)[33m.[39mtoBeVisible()[33m;[39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p01.spec.ts:5:48[22m | [39m test([32m'P01 / T01 — required Carbon Button works'[39m[33m,[39m [36masync[39m ({ page }) [33m=>[39m {  [90m 4 \ | [39m   [36mawait[39m page[33m.[39mgoto([32m'/?case=P01'[39m)[33m;[39m [31m[1m>[22m[39m[90m 5 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByTestId([32m'pilot-case'[39m))[33m.[39mtoHaveText([32m'Pilot case: P01'[39m)[33m;[39m  [90m   \ | [39m                                                [31m[1m^[22m[39m  [90m 6 \ | [39m  [90m 7 \ | [39m   [36mconst[39m button [33m=[39m page[33m.[39mgetByRole([32m'button'[39m[33m,[39m { name[33m:[39m [32m'Submit'[39m[33m,[39m exact[33m:[39m [36mtrue[39m })[33m;[39m  [90m 8 \ | [39m   [36mawait[39m expect(button)[33m.[39mtoBeVisible()[33m;[39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p01.spec.ts:5:48[22m | [39m test([32m'P01 / T01 — required Carbon Button works'[39m[33m,[39m [36masync[39m ({ page }) [33m=>[39m {  [90m 4 \ | [39m   [36mawait[39m page[33m.[39mgoto([32m'/?case=P01'[39m)[33m;[39m [31m[1m>[22m[39m[90m 5 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByTestId([32m'pilot-case'[39m))[33m.[39mtoHaveText([32m'Pilot case: P01'[39m)[33m;[39m  [90m   \ | [39m                                                [31m[1m^[22m[39m  [90m 6 \ | [39m  [90m 7 \ | [39m   [36mconst[39m button [33m=[39m page[33m.[39mgetByRole([32m'button'[39m[33m,[39m { name[33m:[39m [32m'Submit'[39m[33m,[39m exact[33m:[39m [36mtrue[39m })[33m;[39m  [90m 8 \ | [39m   [36mawait[39m expect(button)[33m.[39mtoBeVisible()[33m;[39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p01.spec.ts:5:48[22m | [39m test([32m'P01 / T01 — required Carbon Button works'[39m[33m,[39m [36masync[39m ({ page }) [33m=>[39m {  [90m 4 \ | [39m   [36mawait[39m page[33m.[39mgoto([32m'/?case=P01'[39m)[33m;[39m [31m[1m>[22m[39m[90m 5 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByTestId([32m'pilot-case'[39m))[33m.[39mtoHaveText([32m'Pilot case: P01'[39m)[33m;[39m  [90m   \ | [39m                                                [31m[1m^[22m[39m  [90m 6 \ | [39m  [90m 7 \ | [39m   [36mconst[39m button [33m=[39m page[33m.[39mgetByRole([32m'button'[39m[33m,[39m { name[33m:[39m [32m'Submit'[39m[33m,[39m exact[33m:[39m [36mtrue[39m })[33m;[39m  [90m 8 \ | [39m   [36mawait[39m expect(button)[33m.[39mtoBeVisible()[33m;[39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p01.spec.ts:5:48[22m | [39m test([32m'P01 / T01 — required Carbon Button works'[39m[33m,[39m [36masync[39m ({ page }) [33m=>[39m {  [90m 4 \ | [39m   [36mawait[39m page[33m.[39mgoto([32m'/?case=P01'[39m)[33m;[39m [31m[1m>[22m[39m[90m 5 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByTestId([32m'pilot-case'[39m))[33m.[39mtoHaveText([32m'Pilot case: P01'[39m)[33m;[39m  [90m   \ | [39m                                                [31m[1m^[22m[39m  [90m 6 \ | [39m  [90m 7 \ | [39m   [36mconst[39m button [33m=[39m page[33m.[39mgetByRole([32m'button'[39m[33m,[39m { name[33m:[39m [32m'Submit'[39m[33m,[39m exact[33m:[39m [36mtrue[39m })[33m;[39m  [90m 8 \ | [39m   [36mawait[39m expect(button)[33m.[39mtoBeVisible()[33m;[39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p01.spec.ts:5:48[22m | [39m test([32m'P01 / T01 — required Carbon Button works'[39m[33m,[39m [36masync[39m ({ page }) [33m=>[39m {  [90m 4 \ | [39m   [36mawait[39m page[33m.[39mgoto([32m'/?case=P01'[39m)[33m;[39m [31m[1m>[22m[39m[90m 5 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByTestId([32m'pilot-case'[39m))[33m.[39mtoHaveText([32m'Pilot case: P01'[39m)[33m;[39m  [90m   \ | [39m                                                [31m[1m^[22m[39m  [90m 6 \ | [39m  [90m 7 \ | [39m   [36mconst[39m button [33m=[39m page[33m.[39mgetByRole([32m'button'[39m[33m,[39m { name[33m:[39m [32m'Submit'[39m[33m,[39m exact[33m:[39m [36mtrue[39m })[33m;[39m  [90m 8 \ | [39m   [36mawait[39m expect(button)[33m.[39mtoBeVisible()[33m;[39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p01.spec.ts:5:48[22m | [39m test([32m'P01 / T01 — required Carbon Button works'[39m[33m,[39m [36masync[39m ({ page }) [33m=>[39m {  [90m 4 \ | [39m   [36mawait[39m page[33m.[39mgoto([32m'/?case=P01'[39m)[33m;[39m [31m[1m>[22m[39m[90m 5 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByTestId([32m'pilot-case'[39m))[33m.[39mtoHaveText([32m'Pilot case: P01'[39m)[33m;[39m  [90m   \ | [39m                                                [31m[1m^[22m[39m  [90m 6 \ | [39m  [90m 7 \ | [39m   [36mconst[39m button [33m=[39m page[33m.[39mgetByRole([32m'button'[39m[33m,[39m { name[33m:[39m [32m'Submit'[39m[33m,[39m exact[33m:[39m [36mtrue[39m })[33m;[39m  [90m 8 \ | [39m   [36mawait[39m expect(button)[33m.[39mtoBeVisible()[33m;[39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p01.spec.ts:5:48[22m | [39m test([32m'P01 / T01 — required Carbon Button works'[39m[33m,[39m [36masync[39m ({ page }) [33m=>[39m {  [90m 4 \ | [39m   [36mawait[39m page[33m.[39mgoto([32m'/?case=P01'[39m)[33m;[39m [31m[1m>[22m[39m[90m 5 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByTestId([32m'pilot-case'[39m))[33m.[39mtoHaveText([32m'Pilot case: P01'[39m)[33m;[39m  [90m   \ | [39m                                                [31m[1m^[22m[39m  [90m 6 \ | [39m  [90m 7 \ | [39m   [36mconst[39m button [33m=[39m page[33m.[39mgetByRole([32m'button'[39m[33m,[39m { name[33m:[39m [32m'Submit'[39m[33m,[39m exact[33m:[39m [36mtrue[39m })[33m;[39m  [90m 8 \ | [39m   [36mawait[39m expect(button)[33m.[39mtoBeVisible()[33m;[39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p01.spec.ts:5:48[22m |
| P02 | Pending | Pending | Pending | Pending | PASS | test-results/results.json | All recorded Playwright assertions passed. | [39m test([32m'P02 / T02 — native HTML button preserves expected behaviour'[39m[33m,[39m [36masync[39m ({ page }) [33m=>[39m {  [90m 4 \ | [39m   [36mawait[39m page[33m.[39mgoto([32m'/?case=P02'[39m)[33m;[39m [31m[1m>[22m[39m[90m 5 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByTestId([32m'pilot-case'[39m))[33m.[39mtoHaveText([32m'Pilot case: P02'[39m)[33m;[39m  [90m   \ | [39m                                                [31m[1m^[22m[39m  [90m 6 \ | [39m  [90m 7 \ | [39m   [36mconst[39m button [33m=[39m page[33m.[39mgetByRole([32m'button'[39m[33m,[39m { name[33m:[39m [32m'Submit'[39m[33m,[39m exact[33m:[39m [36mtrue[39m })[33m;[39m  [90m 8 \ | [39m   [36mawait[39m expect(button)[33m.[39mtoBeVisible()[33m;[39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p02.spec.ts:5:48[22m | [39m test([32m'P02 / T02 — native HTML button preserves expected behaviour'[39m[33m,[39m [36masync[39m ({ page }) [33m=>[39m {  [90m 4 \ | [39m   [36mawait[39m page[33m.[39mgoto([32m'/?case=P02'[39m)[33m;[39m [31m[1m>[22m[39m[90m 5 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByTestId([32m'pilot-case'[39m))[33m.[39mtoHaveText([32m'Pilot case: P02'[39m)[33m;[39m  [90m   \ | [39m                                                [31m[1m^[22m[39m  [90m 6 \ | [39m  [90m 7 \ | [39m   [36mconst[39m button [33m=[39m page[33m.[39mgetByRole([32m'button'[39m[33m,[39m { name[33m:[39m [32m'Submit'[39m[33m,[39m exact[33m:[39m [36mtrue[39m })[33m;[39m  [90m 8 \ | [39m   [36mawait[39m expect(button)[33m.[39mtoBeVisible()[33m;[39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p02.spec.ts:5:48[22m | [39m test([32m'P02 / T02 — native HTML button preserves expected behaviour'[39m[33m,[39m [36masync[39m ({ page }) [33m=>[39m {  [90m 4 \ | [39m   [36mawait[39m page[33m.[39mgoto([32m'/?case=P02'[39m)[33m;[39m [31m[1m>[22m[39m[90m 5 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByTestId([32m'pilot-case'[39m))[33m.[39mtoHaveText([32m'Pilot case: P02'[39m)[33m;[39m  [90m   \ | [39m                                                [31m[1m^[22m[39m  [90m 6 \ | [39m  [90m 7 \ | [39m   [36mconst[39m button [33m=[39m page[33m.[39mgetByRole([32m'button'[39m[33m,[39m { name[33m:[39m [32m'Submit'[39m[33m,[39m exact[33m:[39m [36mtrue[39m })[33m;[39m  [90m 8 \ | [39m   [36mawait[39m expect(button)[33m.[39mtoBeVisible()[33m;[39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p02.spec.ts:5:48[22m | [39m test([32m'P02 / T02 — native HTML button preserves expected behaviour'[39m[33m,[39m [36masync[39m ({ page }) [33m=>[39m {  [90m 4 \ | [39m   [36mawait[39m page[33m.[39mgoto([32m'/?case=P02'[39m)[33m;[39m [31m[1m>[22m[39m[90m 5 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByTestId([32m'pilot-case'[39m))[33m.[39mtoHaveText([32m'Pilot case: P02'[39m)[33m;[39m  [90m   \ | [39m                                                [31m[1m^[22m[39m  [90m 6 \ | [39m  [90m 7 \ | [39m   [36mconst[39m button [33m=[39m page[33m.[39mgetByRole([32m'button'[39m[33m,[39m { name[33m:[39m [32m'Submit'[39m[33m,[39m exact[33m:[39m [36mtrue[39m })[33m;[39m  [90m 8 \ | [39m   [36mawait[39m expect(button)[33m.[39mtoBeVisible()[33m;[39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p02.spec.ts:5:48[22m | [39m test([32m'P02 / T02 — native HTML button preserves expected behaviour'[39m[33m,[39m [36masync[39m ({ page }) [33m=>[39m {  [90m 4 \ | [39m   [36mawait[39m page[33m.[39mgoto([32m'/?case=P02'[39m)[33m;[39m [31m[1m>[22m[39m[90m 5 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByTestId([32m'pilot-case'[39m))[33m.[39mtoHaveText([32m'Pilot case: P02'[39m)[33m;[39m  [90m   \ | [39m                                                [31m[1m^[22m[39m  [90m 6 \ | [39m  [90m 7 \ | [39m   [36mconst[39m button [33m=[39m page[33m.[39mgetByRole([32m'button'[39m[33m,[39m { name[33m:[39m [32m'Submit'[39m[33m,[39m exact[33m:[39m [36mtrue[39m })[33m;[39m  [90m 8 \ | [39m   [36mawait[39m expect(button)[33m.[39mtoBeVisible()[33m;[39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p02.spec.ts:5:48[22m | [39m test([32m'P02 / T02 — native HTML button preserves expected behaviour'[39m[33m,[39m [36masync[39m ({ page }) [33m=>[39m {  [90m 4 \ | [39m   [36mawait[39m page[33m.[39mgoto([32m'/?case=P02'[39m)[33m;[39m [31m[1m>[22m[39m[90m 5 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByTestId([32m'pilot-case'[39m))[33m.[39mtoHaveText([32m'Pilot case: P02'[39m)[33m;[39m  [90m   \ | [39m                                                [31m[1m^[22m[39m  [90m 6 \ | [39m  [90m 7 \ | [39m   [36mconst[39m button [33m=[39m page[33m.[39mgetByRole([32m'button'[39m[33m,[39m { name[33m:[39m [32m'Submit'[39m[33m,[39m exact[33m:[39m [36mtrue[39m })[33m;[39m  [90m 8 \ | [39m   [36mawait[39m expect(button)[33m.[39mtoBeVisible()[33m;[39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p02.spec.ts:5:48[22m | [39m test([32m'P02 / T02 — native HTML button preserves expected behaviour'[39m[33m,[39m [36masync[39m ({ page }) [33m=>[39m {  [90m 4 \ | [39m   [36mawait[39m page[33m.[39mgoto([32m'/?case=P02'[39m)[33m;[39m [31m[1m>[22m[39m[90m 5 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByTestId([32m'pilot-case'[39m))[33m.[39mtoHaveText([32m'Pilot case: P02'[39m)[33m;[39m  [90m   \ | [39m                                                [31m[1m^[22m[39m  [90m 6 \ | [39m  [90m 7 \ | [39m   [36mconst[39m button [33m=[39m page[33m.[39mgetByRole([32m'button'[39m[33m,[39m { name[33m:[39m [32m'Submit'[39m[33m,[39m exact[33m:[39m [36mtrue[39m })[33m;[39m  [90m 8 \ | [39m   [36mawait[39m expect(button)[33m.[39mtoBeVisible()[33m;[39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p02.spec.ts:5:48[22m | [39m test([32m'P02 / T02 — native HTML button preserves expected behaviour'[39m[33m,[39m [36masync[39m ({ page }) [33m=>[39m {  [90m 4 \ | [39m   [36mawait[39m page[33m.[39mgoto([32m'/?case=P02'[39m)[33m;[39m [31m[1m>[22m[39m[90m 5 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByTestId([32m'pilot-case'[39m))[33m.[39mtoHaveText([32m'Pilot case: P02'[39m)[33m;[39m  [90m   \ | [39m                                                [31m[1m^[22m[39m  [90m 6 \ | [39m  [90m 7 \ | [39m   [36mconst[39m button [33m=[39m page[33m.[39mgetByRole([32m'button'[39m[33m,[39m { name[33m:[39m [32m'Submit'[39m[33m,[39m exact[33m:[39m [36mtrue[39m })[33m;[39m  [90m 8 \ | [39m   [36mawait[39m expect(button)[33m.[39mtoBeVisible()[33m;[39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p02.spec.ts:5:48[22m |
| P03 | Pending | Pending | Pending | Pending | FAIL | test-results/results.json; test-results/artifacts/p03-P03-T03-—-incorrect-button-interaction-is-detected-chromium/test-failed-1.png; test-results/artifacts/p03-P03-T03-—-incorrect-button-interaction-is-detected-chromium/video.webm; test-results/artifacts/p03-P03-T03-—-incorrect-button-interaction-is-detected-chromium/error-context.md; test-results/artifacts/p03-P03-T03-—-incorrect-button-interaction-is-detected-chromium/trace.zip | Error: [2mexpect([22m[31mlocator[39m[2m).[22mtoHaveText[2m([22m[32mexpected[39m[2m)[22m failed  Locator: getByRole('status') Expected: [32m"Button clicked!"[39m Error: strict mode violation: getByRole('status') resolved to 2 elements:     1) <div role="status" aria-live="polite">Button clicked!</div> aka getByText('Button clicked!')     2) <div role="status" class="cds--inline-notification cds--inline-notification--success cds--inline-notification--hide-close-button">…</div> aka getByRole('status').filter({ hasText: 'success iconSuccessCarbon' })  Call log: [2m  - Expect "toHaveText" getByRole('status') with timeout 5000ms[22m [2m  - waiting for getByRole('status')[22m    [90m 10 \|[39m  [90m 11 \|[39m   [90m// This is the required behaviour assertion. It is expected to FAIL for P03.[39m [31m[1m>[22m[39m[90m 12 \|[39m   [36mawait[39m expect(page[33m.[39mgetByRole([32m'status'[39m))[33m.[39mtoHaveText([32m'Button clicked!'[39m)[33m;[39m  [90m    \|[39m                                          [31m[1m^[22m[39m  [90m 13 \|[39m })[33m;[39m  [90m 14 \|[39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p03.spec.ts:12:42[22m | [39m  [90m 11 \ | [39m   [90m// This is the required behaviour assertion. It is expected to FAIL for P03.[39m [31m[1m>[22m[39m[90m 12 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByRole([32m'status'[39m))[33m.[39mtoHaveText([32m'Button clicked!'[39m)[33m;[39m  [90m    \ | [39m                                          [31m[1m^[22m[39m  [90m 13 \ | [39m })[33m;[39m  [90m 14 \ | [39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p03.spec.ts:12:42[22m | [39m  [90m 11 \ | [39m   [90m// This is the required behaviour assertion. It is expected to FAIL for P03.[39m [31m[1m>[22m[39m[90m 12 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByRole([32m'status'[39m))[33m.[39mtoHaveText([32m'Button clicked!'[39m)[33m;[39m  [90m    \ | [39m                                          [31m[1m^[22m[39m  [90m 13 \ | [39m })[33m;[39m  [90m 14 \ | [39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p03.spec.ts:12:42[22m | [39m  [90m 11 \ | [39m   [90m// This is the required behaviour assertion. It is expected to FAIL for P03.[39m [31m[1m>[22m[39m[90m 12 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByRole([32m'status'[39m))[33m.[39mtoHaveText([32m'Button clicked!'[39m)[33m;[39m  [90m    \ | [39m                                          [31m[1m^[22m[39m  [90m 13 \ | [39m })[33m;[39m  [90m 14 \ | [39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p03.spec.ts:12:42[22m | [39m  [90m 11 \ | [39m   [90m// This is the required behaviour assertion. It is expected to FAIL for P03.[39m [31m[1m>[22m[39m[90m 12 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByRole([32m'status'[39m))[33m.[39mtoHaveText([32m'Button clicked!'[39m)[33m;[39m  [90m    \ | [39m                                          [31m[1m^[22m[39m  [90m 13 \ | [39m })[33m;[39m  [90m 14 \ | [39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p03.spec.ts:12:42[22m | [39m  [90m 11 \ | [39m   [90m// This is the required behaviour assertion. It is expected to FAIL for P03.[39m [31m[1m>[22m[39m[90m 12 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByRole([32m'status'[39m))[33m.[39mtoHaveText([32m'Button clicked!'[39m)[33m;[39m  [90m    \ | [39m                                          [31m[1m^[22m[39m  [90m 13 \ | [39m })[33m;[39m  [90m 14 \ | [39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p03.spec.ts:12:42[22m | [39m  [90m 11 \ | [39m   [90m// This is the required behaviour assertion. It is expected to FAIL for P03.[39m [31m[1m>[22m[39m[90m 12 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByRole([32m'status'[39m))[33m.[39mtoHaveText([32m'Button clicked!'[39m)[33m;[39m  [90m    \ | [39m                                          [31m[1m^[22m[39m  [90m 13 \ | [39m })[33m;[39m  [90m 14 \ | [39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p03.spec.ts:12:42[22m | [39m  [90m 11 \ | [39m   [90m// This is the required behaviour assertion. It is expected to FAIL for P03.[39m [31m[1m>[22m[39m[90m 12 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByRole([32m'status'[39m))[33m.[39mtoHaveText([32m'Button clicked!'[39m)[33m;[39m  [90m    \ | [39m                                          [31m[1m^[22m[39m  [90m 13 \ | [39m })[33m;[39m  [90m 14 \ | [39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p03.spec.ts:12:42[22m | [39m  [90m 11 \ | [39m   [90m// This is the required behaviour assertion. It is expected to FAIL for P03.[39m [31m[1m>[22m[39m[90m 12 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByRole([32m'status'[39m))[33m.[39mtoHaveText([32m'Button clicked!'[39m)[33m;[39m  [90m    \ | [39m                                          [31m[1m^[22m[39m  [90m 13 \ | [39m })[33m;[39m  [90m 14 \ | [39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p03.spec.ts:12:42[22m | [39m  [90m 11 \ | [39m   [90m// This is the required behaviour assertion. It is expected to FAIL for P03.[39m [31m[1m>[22m[39m[90m 12 \ | [39m   [36mawait[39m expect(page[33m.[39mgetByRole([32m'status'[39m))[33m.[39mtoHaveText([32m'Button clicked!'[39m)[33m;[39m  [90m    \ | [39m                                          [31m[1m^[22m[39m  [90m 13 \ | [39m })[33m;[39m  [90m 14 \ | [39m [2m    at /Users/aishwaryakadam/Documents/Thesis/carbon-thesis/tests/pilot/p03.spec.ts:12:42[22m |
| P04 | Pending | Pending | Pending | Pending | PASS | test-results/results.json | All recorded Playwright assertions passed. |
| P05 | Pending | Pending | Pending | Pending | PASS | test-results/results.json | All recorded Playwright assertions passed. |
| P06 | Pending | Pending | Pending | Pending | PASS | test-results/results.json | All recorded Playwright assertions passed. |
| P07 | Pending | Pending | Pending | Pending | PASS | test-results/results.json | All recorded Playwright assertions passed. |
| P08 | Pending | Pending | Pending | Pending | PASS | test-results/results.json | All recorded Playwright assertions passed. |
| P09 | Pending | Pending | Pending | Pending | PASS | test-results/results.json | All recorded Playwright assertions passed. |

## 4. Browser-Test Evidence

For each case, record the browser-test outcome independently of the evaluator predictions.

Evidence should include, where available:

- Playwright test output and execution status.
- The specific assertion that passed or failed.
- Error messages and stack traces.
- Screenshots showing the relevant UI state.
- Playwright traces, where available.
- The test file and case identifier.
- Any timeout, environment failure, or unresolved ambiguity.

A browser test is `PASS` only when all required assertions for that case pass. A test is `FAIL` when an assertion fails under a valid test execution. Use `INCONCLUSIVE` when the test cannot establish the expected behaviour because of an unresolved environment issue, timeout, or insufficient evidence.

Do not treat an unexecuted test as a failure.

## 5. Classification and Metric Definitions

Calculate the metrics separately for the structural-only baseline and the functional-aware approach, using the same eligible cases and independently established ground truth.

For the primary comparison, define the positive class as **a genuine structural design-system violation**.

| Classification | Meaning |
|---|---|
| TP (true positive) | Ground truth identifies a violation, and the evaluator predicts a violation. |
| FP (false positive) | Ground truth identifies compliance, but the evaluator predicts a violation. |
| TN (true negative) | Ground truth identifies compliance, and the evaluator predicts compliance. |
| FN (false negative) | Ground truth identifies a violation, but the evaluator predicts compliance. |

Only cases with established ground truth and usable evaluator predictions should contribute to the confusion matrix. Exclude unresolved or uncertain cases from the binary calculation and report the exclusion count.

### Metric formulas

**Precision**

\[
\mathrm{Precision}=\frac{TP}{TP+FP}
\]

The proportion of predicted violations that are genuine violations.

**Recall**

\[
\mathrm{Recall}=\frac{TP}{TP+FN}
\]

The proportion of genuine violations detected.

**False-positive rate (FPR)**

\[
\mathrm{FPR}=\frac{FP}{FP+TN}
\]

The proportion of compliant cases incorrectly classified as violations.

**False-negative rate (FNR)**

\[
\mathrm{FNR}=\frac{FN}{FN+TP}
\]

The proportion of genuine violations incorrectly classified as compliant.

If a denominator is zero, report the corresponding metric as `N/A`; do not substitute zero.

## 6. Metric Results

Keep this section unpopulated until predictions and ground-truth labels are available.

| Metric | Structural-only baseline | Functional-aware approach |
|---|---:|---:|
| Eligible cases | Not calculated | Not calculated |
| Excluded or uncertain cases | Not calculated | Not calculated |
| TP | Not calculated | Not calculated |
| FP | Not calculated | Not calculated |
| TN | Not calculated | Not calculated |
| FN | Not calculated | Not calculated |
| Precision | Not calculated | Not calculated |
| Recall | Not calculated | Not calculated |
| FPR | Not calculated | Not calculated |
| FNR | Not calculated | Not calculated |

## 7. Comparison and Interpretation

After completing the experiment, document:

1. Whether functional-aware evaluation reduced false-positive detections compared with structural-only evaluation.
2. The absolute difference in false positives and false-positive rate.
3. Whether recall decreased, remained stable, or improved.
4. The number of cases excluded because of missing ground truth, uncertain predictions, or unusable evidence.
5. Whether the browser tests confirmed the expected UI behaviour for each included case.
6. Any failures, limitations, or alternative explanations that affect interpretation.

Report the absolute FPR difference as:

\[
\Delta\mathrm{FPR}
=\mathrm{FPR}_{\mathrm{baseline}}
-\mathrm{FPR}_{\mathrm{functional-aware}}
\]

A positive value indicates a lower false-positive rate for the functional-aware approach, provided both rates use comparable eligible cases.

Because this is an initial nine-case pilot, interpret results as preliminary evidence. Do not claim statistical significance or generalisability from the pilot alone.

## 8. Completion Criteria

The results document is ready for analysis when:

- [ ] All nine cases have explicit task mappings.
- [ ] Manual structural-compliance labels are established independently.
- [ ] Functional-equivalence labels and supporting evidence are recorded.
- [ ] Both evaluators have produced recorded predictions.
- [ ] Browser-test outcomes are recorded separately.
- [ ] Evidence paths are verified.
- [ ] Errors and uncertain cases are documented.
- [ ] TP, FP, TN, and FN are calculated for each approach.
- [ ] Precision, recall, FPR, and FNR are calculated using eligible cases.
- [ ] The comparison is interpreted against the research question.

**Current conclusion:** No empirical conclusion can yet be drawn about whether functional-aware evaluation reduces false-positive detections. The results remain pending until the required labels, predictions, and test evidence have been established.

