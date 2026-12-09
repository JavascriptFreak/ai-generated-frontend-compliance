#!/usr/bin/env tsx
/**
 * Build the pilot JSON specification from the pilot documentation and source code.
 *
 * Run:
 *   npx tsx scripts/generate-pilot-spec.ts
 *
 * This script does not modify existing Playwright tests. It records missing facts as
 * unresolved rather than guessing ground-truth classifications.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CATALOG = "src/docs/pilot/pilot-task-catalog.md";
const GROUND_TRUTH = "src/docs/pilot/ground-truth-examples.md";
const PROTOCOL = "src/docs/pilot/browser-test-protocol.md";
const APP = "src/App.tsx";
const OUTPUT = "src/docs/pilot/generated/pilot-test-spec.json";

type PilotCase = {
  id: string;
  taskId: string | null;
  component: string | null;
  scenario: string | null;
  title: string;
  route: string | null;
  implementationPath: string | null;
  expected: {
    label: string | null;
    placeholder: string | null;
    inputValue: string | null;
    action: string | null;
    expectedText: string | null;
  };
  specification: {
    initialUiState: string | null;
    userAction: string | null;
    expectedUiState: string | null;
  };
  groundTruth: {
    structuralCompliance: "compliant" | "violation" | "pending";
    functionalEquivalence: "equivalent" | "not-equivalent" | "unverified";
    evidence: string[];
  };
  status: "ready" | "needs-review";
  unresolved: string[];
};

function readOptional(relativePath: string): string {
  const full = path.join(ROOT, relativePath);
  return fs.existsSync(full) ? fs.readFileSync(full, "utf8") : "";
}
function exists(relativePath: string): boolean {
  return fs.existsSync(path.join(ROOT, relativePath));
}
function normalizeCell(value: string): string {
  return value.replace(/<br\s*\/?>/gi, " ").replace(/`/g, "").trim();
}
function splitMarkdownRow(line: string): string[] {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(normalizeCell);
}
function isSeparatorRow(line: string): boolean {
  return /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
}
function parseMarkdownTables(markdown: string): string[][][] {
  const lines = markdown.split(/\r?\n/);
  const tables: string[][][] = [];
  let i = 0;
  while (i < lines.length) {
    if (lines[i].includes("|") && i + 1 < lines.length && isSeparatorRow(lines[i + 1])) {
      const table: string[][] = [splitMarkdownRow(lines[i])];
      i += 2;
      while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
        table.push(splitMarkdownRow(lines[i]));
        i++;
      }
      tables.push(table);
    } else {
      i++;
    }
  }
  return tables;
}
function findHeaderIndex(headers: string[], candidates: string[]): number {
  const normalized = headers.map(h => h.toLowerCase().replace(/[^a-z0-9]/g, ""));
  for (const candidate of candidates) {
    const idx = normalized.indexOf(candidate.toLowerCase().replace(/[^a-z0-9]/g, ""));
    if (idx >= 0) return idx;
  }
  return -1;
}
function parseTaskRows(markdown: string): Array<Record<string, string>> {
  const wanted = [
    ["taskId", ["Task ID", "Task", "ID"]],
    ["pilotCase", ["Pilot case", "Case", "Pilot ID"]],
    ["component", ["Component"]],
    ["scenario", ["Scenario", "Task description", "Description"]],
    ["status", ["Pilot status", "Status"]],
  ] as const;
  const results: Array<Record<string, string>> = [];
  for (const table of parseMarkdownTables(markdown)) {
    const headers = table[0] ?? [];
    const indexes = wanted.map(([, names]) => findHeaderIndex(headers, [...names]));
    // Accept tables with at least a task/case identifier and component or scenario.
    if (indexes[0] < 0 && indexes[1] < 0) continue;
    for (const row of table.slice(1)) {
      const record: Record<string, string> = {};
      wanted.forEach(([key], i) => {
        record[key] = indexes[i] >= 0 ? (row[indexes[i]] ?? "").trim() : "";
      });
      const joined = Object.values(record).join(" ");
      const taskMatch = joined.match(/\bT0?([1-9])\b/i);
      const caseMatch = joined.match(/\bP0?([1-9])\b/i);
      if (!record.taskId && taskMatch) record.taskId = `T0${taskMatch[1]}`;
      if (!record.pilotCase && caseMatch) record.pilotCase = `P0${caseMatch[1]}`;
      if (!record.pilotCase && taskMatch) record.pilotCase = `P0${taskMatch[1]}`;
      if (!record.taskId && caseMatch) record.taskId = `T0${caseMatch[1]}`;
      if (record.taskId || record.pilotCase) results.push(record);
    }
  }

  // Fallback: discover task/case pairs in headings or prose if the table layout differs.
  if (results.length === 0) {
    for (const line of markdown.split(/\r?\n/)) {
      const task = line.match(/\b(T0[1-9])\b/i);
      const pilot = line.match(/\b(P0[1-9])\b/i);
      if (!task && !pilot) continue;
      const number = Number((task?.[1] ?? pilot?.[1])?.slice(1));
      results.push({
        taskId: task?.[1]?.toUpperCase() ?? `T0${number}`,
        pilotCase: pilot?.[1]?.toUpperCase() ?? `P0${number}`,
        component: /button/i.test(line) ? "Button" : /text.?input/i.test(line) ? "TextInput" : /checkbox/i.test(line) ? "Checkbox" : "",
        scenario: line.replace(/^#+\s*/, "").replace(/^[\s|*-]+/, "").trim(),
        status: "",
      });
    }
  }

  const deduped = new Map<string, Record<string, string>>();
  for (const row of results) {
    const n = Number((row.pilotCase || row.taskId).match(/[1-9]/)?.[0]);
    if (!n || n < 1 || n > 9) continue;
    const id = `P0${n}`;
    if (!deduped.has(id)) deduped.set(id, { ...row, pilotCase: id, taskId: row.taskId || `T0${n}` });
  }
  return [...deduped.values()].sort((a, b) => Number(a.pilotCase.slice(1)) - Number(b.pilotCase.slice(1)));
}
function extractComponent(row: Record<string, string>, n: number): string | null {
  const fromRow = row.component?.trim();
  if (fromRow) return fromRow;
  if (n <= 3) return "Button";
  if (n <= 6) return "TextInput";
  return "Checkbox";
}
function extractTitle(row: Record<string, string>, n: number, component: string): string {
  const text = `${row.scenario ?? ""} ${row.pilotCase ?? ""}`.replace(/\s+/g, " ").trim();
  if (text && !/^P0[1-9]$/.test(text)) return text.slice(0, 180);
  const defaults: Record<number, string> = {
    1: "Button: Required Carbon Button",
    2: "Button pilot case 2",
    3: "Button pilot case 3",
    4: "TextInput pilot case 4",
    5: "TextInput pilot case 5",
    6: "TextInput pilot case 6",
    7: "Checkbox pilot case 7",
    8: "Checkbox pilot case 8",
    9: "Checkbox pilot case 9",
  };
  return defaults[n] ?? `${component} pilot case ${n}`;
}
function findSourcePaths(): string[] {
  const roots = ["src"];
  const found: string[] = [];
  const ignored = new Set(["node_modules", ".git", "dist", "coverage", "generated"]);
  function walk(dir: string, depth: number) {
    if (depth > 6 || !fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!ignored.has(entry.name)) walk(path.join(dir, entry.name), depth + 1);
      } else if (/\.(tsx|ts|jsx|js)$/.test(entry.name) && !entry.name.endsWith(".spec.ts")) {
        found.push(path.relative(ROOT, path.join(dir, entry.name)));
      }
    }
  }
  for (const root of roots) walk(path.join(ROOT, root), 0);
  return found;
}
function findImplementation(component: string, allSource: Array<{ path: string; text: string }>): string | null {
  const componentPattern = component === "TextInput" ? /TextInput|TextField/i :
    component === "Checkbox" ? /Checkbox/i : /Button/i;
  const app = allSource.find(s => s.path === APP);
  if (app && componentPattern.test(app.text)) return APP;
  const candidate = allSource.find(s => componentPattern.test(s.text) && /return\s*\(|<\w+/m.test(s.text));
  return candidate?.path ?? null;
}
function inferExpected(component: string, implementationPath: string | null, sourceText: string): PilotCase["expected"] {
  const expected = { label: null, placeholder: null, inputValue: null, action: null, expectedText: null };
  if (!implementationPath) return expected;

  if (component === "Button") {
    // Prefer a complete JSX element so child text such as "Submit" is captured.
    const completeButtons = [
      ...sourceText.matchAll(/<(Button|button)\b([^>]*)>([\s\S]*?)<\/\1>/g),
    ];
    const complete = completeButtons.find(m => /Submit|Click|Save|Continue/i.test(m[3])) ?? completeButtons[0];
    if (complete) {
      const childText = complete[3].replace(/<[^>]+>/g, " ").replace(/\{[^}]*\}/g, " ").replace(/\s+/g, " ").trim();
      expected.label = childText || complete[2].match(/\b(?:label|title|aria-label)\s*=\s*["']([^"']+)["']/i)?.[1] || null;
    }
    if (!expected.label) {
      const opening = sourceText.match(/<(?:Button|button)\b([^>]*)\/?>/);
      expected.label = opening?.[1].match(/\b(?:label|title|aria-label)\s*=\s*["']([^"']+)["']/i)?.[1] ?? null;
    }
    const alertMatch = sourceText.match(/\balert\s*\(\s*["'`]([^"'`]+)["'`]\s*\)/);
    const handlerTextMatch = sourceText.match(/(?:onClick|handleClick)\s*=\s*\{?[\s\S]{0,300}?\balert\s*\(\s*["'`]([^"'`]+)["'`]\s*\)/);
    expected.expectedText = alertMatch?.[1] ?? handlerTextMatch?.[1] ?? null;
    if (expected.label || expected.expectedText) expected.action = "click";
  } else {
    const tag = component === "TextInput" ? /<(?:TextInput|TextField|input)\b[\s\S]{0,700}?>/gi : /<Checkbox\b[\s\S]{0,700}?>/gi;
    const matches = [...sourceText.matchAll(tag)];
    const candidate = matches.find(m => /labelText|label=|placeholder=/i.test(m[0]))?.[0] ?? matches[0]?.[0];
    if (candidate) {
      expected.label = candidate.match(/\blabelText\s*=\s*["']([^"']+)["']/i)?.[1]
        ?? candidate.match(/\blabel\s*=\s*["']([^"']+)["']/i)?.[1] ?? null;
      expected.placeholder = candidate.match(/\bplaceholder\s*=\s*["']([^"']+)["']/i)?.[1] ?? null;
      expected.inputValue = candidate.match(/\b(?:value|defaultValue)\s*=\s*["']([^"']+)["']/i)?.[1] ?? null;
      expected.action = component === "Checkbox" ? "toggle" : "fill";
    }
  }
  return expected;
}
function addUnresolved(c: PilotCase, condition: boolean, field: string) {
  if (condition) c.unresolved.push(field);
}

const catalog = readOptional(CATALOG);
if (!catalog) {
  console.error(`Missing required file: ${CATALOG}`);
  process.exit(1);
}
const groundTruthText = readOptional(GROUND_TRUTH);
const protocolText = readOptional(PROTOCOL);
const sourceFiles = findSourcePaths().map(file => ({ path: file, text: readOptional(file) }));
const allEvidence = [groundTruthText, protocolText, ...sourceFiles.map(s => s.text)].join("\n");
const rows = parseTaskRows(catalog);
if (rows.length === 0) {
  console.error(`Could not find pilot task rows in ${CATALOG}. Expected Markdown table rows containing T01–T09 or P01–P09.`);
  process.exit(1);
}

const cases: PilotCase[] = rows.map(row => {
  const n = Number((row.pilotCase || row.taskId).match(/[1-9]/)?.[0]);
  const id = `P0${n}`;
  const taskId = row.taskId || `T0${n}`;
  const component = extractComponent(row, n);
  const title = extractTitle(row, n, component ?? "Component");
  const implementationPath = component ? findImplementation(component, sourceFiles) : null;
  const implementationText = implementationPath ? readOptional(implementationPath) : "";
  const expected = component ? inferExpected(component, implementationPath, implementationText) : {
    label: null, placeholder: null, inputValue: null, action: null, expectedText: null,
  };
  const relevantGroundTruth = groundTruthText.split(/\r?\n/).filter(line =>
    new RegExp(`\\b${id}\\b|\\b${taskId}\\b`, "i").test(line)
  );
  const gtJoined = relevantGroundTruth.join(" ");
  const structural = /\b(structural compliance|structuralCompliance)\s*[:=]\s*(compliant|pass)\b/i.test(gtJoined) ? "compliant" :
    /\b(structural compliance|structuralCompliance)\s*[:=]\s*(violation|non-compliant|fail)\b/i.test(gtJoined) ? "violation" : "pending";
  const functional = /\b(functional equivalence|functionalEquivalence)\s*[:=]\s*(equivalent|yes|true)\b/i.test(gtJoined) ? "equivalent" :
    /\b(functional equivalence|functionalEquivalence)\s*[:=]\s*(not-equivalent|not equivalent|no|false)\b/i.test(gtJoined) ? "not-equivalent" : "unverified";

  const c: PilotCase = {
    id, taskId, component, scenario: row.scenario || null, title,
    route: null,
    implementationPath,
    expected,
    specification: { initialUiState: null, userAction: expected.action, expectedUiState: expected.expectedText },
    groundTruth: { structuralCompliance: structural, functionalEquivalence: functional, evidence: relevantGroundTruth },
    status: "needs-review",
    unresolved: [],
  };
  addUnresolved(c, !c.component, "component");
  addUnresolved(c, !c.implementationPath, "implementationPath");
  addUnresolved(c, !c.route, "route");
  addUnresolved(c, !c.expected.label, "expected.label");
  if (component === "TextInput") addUnresolved(c, !c.expected.placeholder, "expected.placeholder");
  if (component === "TextInput") addUnresolved(c, !c.expected.inputValue, "expected.inputValue");
  addUnresolved(c, !c.expected.action, "expected.action");
  if (component === "Button" || component === "Checkbox") addUnresolved(c, !c.expected.expectedText && component === "Button", "expected.expectedText");
  addUnresolved(c, !c.specification.initialUiState, "specification.initialUiState");
  addUnresolved(c, !c.specification.userAction, "specification.userAction");
  addUnresolved(c, !c.specification.expectedUiState, "specification.expectedUiState");
  addUnresolved(c, c.groundTruth.structuralCompliance === "pending", "groundTruth.structuralCompliance");
  addUnresolved(c, c.groundTruth.functionalEquivalence === "unverified", "groundTruth.functionalEquivalence");
  c.unresolved = [...new Set(c.unresolved)];
  c.status = c.unresolved.length === 0 ? "ready" : "needs-review";
  return c;
});

const output = {
  schemaVersion: "1.0.0",
  experiment: "carbon-design-system-compliance-pilot",
  generationStatus: cases.every(c => c.status === "ready") ? "ready" : "draft",
  generatedAt: new Date().toISOString(),
  sources: [CATALOG, GROUND_TRUTH, PROTOCOL, APP].filter(exists),
  cases,
  summary: {
    includedCases: cases.length,
    ready: cases.filter(c => c.status === "ready").length,
    needsReview: cases.filter(c => c.status !== "ready").length,
    unresolvedFields: cases.reduce((sum, c) => sum + c.unresolved.length, 0),
  },
};
const outputPath = path.join(ROOT, OUTPUT);
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(output, null, 2) + "\n", "utf8");
console.log(`Generated: ${OUTPUT}`);
console.log(`Included cases: ${cases.length}`);
console.log(`Ready: ${output.summary.ready}`);
console.log(`Needs review: ${output.summary.needsReview}`);
console.log(`Unresolved fields: ${output.summary.unresolvedFields}`);
for (const c of cases) {
  if (c.unresolved.length) console.log(`${c.id} (${c.taskId}) needs-review: ${c.unresolved.join(", ")}`);
}
