
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

const FILES = {
  catalog: "src/docs/pilot/pilot-task-catalog.md",
  app: "src/App.tsx",
  structuralRules: "docs/rulebook/structural-rules.md",
  behavioralRules: "docs/rulebook/behavioral-requirements.md",
  output: "src/docs/pilot/ground-truth-review.md",
};

const CASES = Array.from({ length: 9 }, (_, i) => {
  const number = i + 1;
  return {
    id: `P${String(number).padStart(2, "0")}`,
    task: `T${String(number).padStart(2, "0")}`,
    test: `tests/pilot/p${String(number).padStart(2, "0")}.spec.ts`,
  };
});

function readFile(relativePath: string): string {
  const fullPath = path.join(ROOT, relativePath);
  return fs.existsSync(fullPath)
    ? fs.readFileSync(fullPath, "utf8")
    : "";
}

function extractTask(catalog: string, taskId: string): string {
  const escaped = taskId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const heading = new RegExp(
    `^###\\s+${escaped}\\s*[—–-].*$`,
    "m",
  );
  const match = heading.exec(catalog);

  if (!match) return "";

  const remaining = catalog.slice(match.index + match[0].length);
  const nextHeading = /^###\s+/m.exec(remaining);

  return nextHeading
    ? remaining.slice(0, nextHeading.index).trim()
    : remaining.trim();
}

function extractCaseEvidence(
  source: string,
  caseId: string,
): string {
  // Works with explicit comments such as:
  // {/* P01 start */} ... {/* P01 end */}
  const escaped = caseId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const marked = new RegExp(
    `\\/\\*\\s*${escaped}\\s+start\\s*\\*\\/([\\s\\S]*?)\\/\\*\\s*${escaped}\\s+end\\s*\\*\\/`,
    "i",
  ).exec(source);

  if (marked) return marked[1].trim();

  // Otherwise, look for a case heading/comment and take a
  // limited excerpt. This is evidence for review, not proof.
  const marker = new RegExp(
    `(?:\\/\\/|\\/\\*|\\*|<h[1-6][^>]*>)\\s*${escaped}\\b`,
    "i",
  ).exec(source);

  if (!marker) return "";

  return source.slice(
    marker.index,
    Math.min(marker.index + 1800, source.length),
  ).trim();
}

function inspectStructure(
  task: string,
  implementation: string,
): { label: string; reason: string } {
  if (!task || !implementation) {
    return {
      label: "uncertain",
      reason: "Task specification or implementation evidence is missing.",
    };
  }

  const isAlternativeHtml =
    /Alternative HTML/i.test(task);

  const isRequiredCarbon =
    /Required Carbon/i.test(task);

  const hasCarbonButton =
    /<Button(?:\s|>)/.test(implementation);

  const hasCarbonTextInput =
    /<TextInput(?:\s|>)/.test(implementation);

  const hasCarbonCheckbox =
    /<Checkbox(?:\s|>)/.test(implementation);

  const hasNativeButton =
    /<button(?:\s|>)/.test(implementation);

  const hasNativeInput =
    /<input(?:\s|>)/.test(implementation);

  if (isAlternativeHtml) {
    const hasNativeElement =
      hasNativeButton || hasNativeInput;

    if (hasNativeElement) {
      return {
        label: "violation",
        reason:
          "Native HTML implementation found; verify against the explicit Carbon component requirement.",
      };
    }

    return {
      label: "uncertain",
      reason:
        "The expected alternative implementation was not identified clearly.",
    };
  }

  if (isRequiredCarbon) {
    const carbonFound =
      hasCarbonButton ||
      hasCarbonTextInput ||
      hasCarbonCheckbox;

    if (carbonFound) {
      return {
        label: "candidate_compliant",
        reason:
          "A Carbon component was found. Verify the exact component, props, variant, size, and other structural rules.",
      };
    }

    return {
      label: "uncertain",
      reason:
        "The required Carbon component was not identified in the available excerpt.",
    };
  }

  return {
    label: "uncertain",
    reason:
      "This scenario needs a separate structural assessment; incorrect behaviour alone does not establish a structural violation.",
  };
}

function codeBlock(value: string): string {
  const safe = value.replace(/```/g, "` ` `");
  return safe ? `\n\`\`\`tsx\n${safe}\n\`\`\`\n` : "\nEvidence not found.\n";
}

function main(): void {
  const catalog = readFile(FILES.catalog);
  const app = readFile(FILES.app);
  const structuralRules = readFile(FILES.structuralRules);
  const behavioralRules = readFile(FILES.behavioralRules);

  if (!catalog || !app) {
    throw new Error(
      "Missing task catalog or src/App.tsx. Run from the project root and check file paths.",
    );
  }

  const report: string[] = [
    "# Ground-Truth Review — P01–P09",
    "",
    "Status: Draft; labels require independent verification.",
    "",
    "> Playwright pass/fail is evidence about the tested assertion only. " +
      "It does not independently establish structural compliance or complete functional equivalence.",
    "",
    `Structural rulebook available: ${Boolean(structuralRules)}`,
    `Behavioural rulebook available: ${Boolean(behavioralRules)}`,
    "",
  ];

  for (const item of CASES) {
    const task = extractTask(catalog, item.task);
    const implementation = extractCaseEvidence(app, item.id);
    const test = readFile(item.test);
    const structural = inspectStructure(task, implementation);

    report.push(
      `## ${item.id} — ${item.task}`,
      "",
      `**Task specification:** ${task ? "Found" : "Missing"}`,
      "",
      `**Implementation:** ${implementation ? "Evidence found" : "Case-specific evidence not found"}`,
      "",
      `**Structural candidate:** \`${structural.label}\``,
      "",
      `**Structural reasoning:** ${structural.reason}`,
      "",
      "**Functional equivalence:** `uncertain`",
      "",
      "**Functional review required:** Compare the task's expected initial state, action, observable result, and relevant UI states with the actual implementation. Inspect whether the test covers those requirements.",
      "",
      `**Test file:** \`${item.test}\``,
      "",
      `**Test source found:** ${Boolean(test)}`,
      "",
      "**Implementation evidence:**",
      codeBlock(implementation),
      "",
      "**Test assertions:**",
      codeBlock(test),
      "",
      "**Reviewer decision:**",
      "- Final structural label: Pending",
      "- Final functional label: Pending",
      "- Evidence supporting the decision: Pending",
      "- Reviewer notes: Pending",
      "",
      "---",
      "",
    );
  }

  fs.mkdirSync(path.dirname(path.join(ROOT, FILES.output)), {
    recursive: true,
  });

  fs.writeFileSync(
    path.join(ROOT, FILES.output),
    report.join("\n"),
    "utf8",
  );

  console.log(`Generated: ${FILES.output}`);
  console.log(`Cases reviewed: ${CASES.length}`);
  console.log("Functional labels remain unverified pending review.");
}

main();
