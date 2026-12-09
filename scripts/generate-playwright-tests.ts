#!/usr/bin/env tsx
/**
 * Generate reviewable Playwright specs from the pilot JSON.
 *
 * Run:
 *   npx tsx scripts/generate-playwright-tests.ts
 *
 * Writes to tests/generated/ and never overwrites an existing test.
 * Unresolved requirements become test.fixme() rather than invented assertions.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SPEC_PATH = "src/docs/pilot/generated/pilot-test-spec.json";
const OUTPUT_DIR = "tests/generated";

type Case = {
  id: string;
  taskId?: string | null;
  title?: string;
  component?: string | null;
  route?: string | null;
  implementationPath?: string | null;
  expected?: {
    label?: string | null;
    placeholder?: string | null;
    inputValue?: string | null;
    action?: string | null;
    expectedText?: string | null;
  };
  specification?: {
    initialUiState?: string | null;
    userAction?: string | null;
    expectedUiState?: string | null;
  };
  status?: string;
  unresolved?: string[];
};
type Spec = { cases?: Case[] };

function readJson(file: string): Spec {
  if (!fs.existsSync(file)) {
    throw new Error(`Missing ${SPEC_PATH}. Run: npx tsx scripts/generate-pilot-spec.ts`);
  }
  return JSON.parse(fs.readFileSync(file, "utf8")) as Spec;
}
function safeString(value: unknown): string {
  return typeof value === "string" ? value : "";
}
function quote(value: string): string {
  return JSON.stringify(value);
}
function safeFileName(id: string): string {
  if (!/^P0[1-9]$/.test(id)) throw new Error(`Unsafe pilot case id: ${id}`);
  return `${id.toLowerCase()}.spec.ts`;
}
function buildTest(c: Case): string {
  const unresolved = Array.isArray(c.unresolved) ? c.unresolved : [];
  const label = safeString(c.expected?.label);
  const placeholder = safeString(c.expected?.placeholder);
  const inputValue = safeString(c.expected?.inputValue);
  const action = safeString(c.expected?.action);
  const expectedText = safeString(c.expected?.expectedText);
  const route = safeString(c.route);
  const title = safeString(c.title) || `${c.id} pilot case`;
  const component = safeString(c.component);

  const missing: string[] = [];
  if (!route) missing.push("route");
  if (!action) missing.push("expected.action");
  if (action === "click" && !label) missing.push("expected.label");
  if (action === "click" && !expectedText) missing.push("expected.expectedText");
  if (action === "fill" && !placeholder && !label) missing.push("expected.placeholder or expected.label");
  if (action === "fill" && inputValue === "") missing.push("expected.inputValue");
  if (action === "toggle" && !label) missing.push("expected.label");
  if (unresolved.length > 0) missing.push(...unresolved);

  const uniqueMissing = [...new Set(missing)];
  const lines: string[] = [
    'import { test, expect } from "@playwright/test";',
    "",
    `test(${quote(`${c.id} — ${title}`)}, async ({ page }) => {`,
  ];

  if (uniqueMissing.length > 0) {
    lines.push(`  test.fixme(true, ${quote(`Requirements need review: ${uniqueMissing.join(", ")}`)});`);
    lines.push("  // The generator intentionally does not invent a route or expected behavior.");
    lines.push("});", "");
    return lines.join("\n");
  }

  lines.push(`  await page.goto(${quote(route)});`);
  if (action === "click") {
    lines.push(`  const target = page.getByRole("button", { name: ${quote(label)}, exact: true });`);
    lines.push("  await expect(target).toBeVisible();");
    lines.push("  await expect(target).toBeEnabled();");
    lines.push("  await target.click();");
    lines.push(`  await expect(page.getByText(${quote(expectedText)}, { exact: true })).toBeVisible();`);
  } else if (action === "fill") {
    if (placeholder) lines.push(`  const target = page.getByPlaceholder(${quote(placeholder)}, { exact: true });`);
    else lines.push(`  const target = page.getByLabel(${quote(label)}, { exact: true });`);
    lines.push("  await expect(target).toBeVisible();");
    lines.push(`  await target.fill(${quote(inputValue)});`);
    lines.push(`  await expect(target).toHaveValue(${quote(inputValue)});`);
  } else if (action === "toggle") {
    lines.push(`  const target = page.getByLabel(${quote(label)}, { exact: true });`);
    lines.push("  await expect(target).toBeVisible();");
    lines.push("  await target.check();");
    lines.push("  await expect(target).toBeChecked();");
  } else {
    lines.push(`  test.fixme(true, ${quote(`Unsupported action "${action}" for ${component}`)});`);
  }
  lines.push("});", "");
  return lines.join("\n");
}

const specFile = path.join(ROOT, SPEC_PATH);
const spec = readJson(specFile);
if (!Array.isArray(spec.cases) || spec.cases.length === 0) {
  throw new Error(`Invalid JSON: expected a non-empty top-level "cases" array in ${SPEC_PATH}`);
}
const outputDir = path.join(ROOT, OUTPUT_DIR);
fs.mkdirSync(outputDir, { recursive: true });

let created = 0;
let skipped = 0;
for (const c of spec.cases) {
  if (!c || typeof c.id !== "string") {
    console.warn("Skipping malformed case without an id.");
    continue;
  }
  const file = path.join(outputDir, safeFileName(c.id));
  if (fs.existsSync(file)) {
    console.log(`Skipped existing file: ${path.relative(ROOT, file)}`);
    skipped++;
    continue;
  }
  fs.writeFileSync(file, buildTest(c), { encoding: "utf8", flag: "wx" });
  console.log(`Created: ${path.relative(ROOT, file)}`);
  created++;
}
console.log(`Finished. Created: ${created}; skipped existing: ${skipped}.`);
console.log(`Output directory: ${OUTPUT_DIR}`);
