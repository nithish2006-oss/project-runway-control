export const stageKeys = [
  "requirements",
  "architecture",
  "development",
  "database",
  "testing",
  "debugging",
  "deployment",
  "report",
] as const;
export type StageKey = (typeof stageKeys)[number];
export type StageStatus = "pending" | "running" | "passed" | "failed" | "skipped";
export type RunStatus =
  "running" | "paused" | "awaiting_approval" | "completed" | "needs_attention";
export type Scenario = "repair_once" | "pass" | "always_fail";
export interface Stage {
  status: StageStatus;
  summary: string;
  startedAt: number | null;
  retries: number;
}
export interface RunState {
  status: RunStatus;
  stages: Record<StageKey, Stage>;
  repairs: number;
  testsPassed: boolean;
  scenario: Scenario;
  retryLimit: number;
  timeout: number;
  approvalGate: boolean;
  updatedAt: number;
}
export interface Event {
  agent: string;
  event: string;
  severity: "info" | "success" | "warning" | "error";
  details: string;
}
export interface Artifact {
  stage: StageKey;
  name: string;
  content: string;
}
export interface Transition {
  state: RunState;
  logs: Event[];
  artifacts: Artifact[];
}
export interface Settings {
  retryLimit: number;
  timeout: number;
  approvalGate: boolean;
}
export const defaultSettings: Settings = { retryLimit: 3, timeout: 60, approvalGate: false };
export const stageNames: Record<StageKey, string> = {
  requirements: "Requirements",
  architecture: "Architecture",
  development: "Development",
  database: "Database",
  testing: "Testing",
  debugging: "Debugging",
  deployment: "Release verification",
  report: "Final report",
};
export const agentNames: Record<StageKey, string> = {
  requirements: "Requirement Analyst",
  architecture: "Software Architect",
  development: "Developer",
  database: "Database Engineer",
  testing: "QA / Testing",
  debugging: "Debugging / Repair",
  deployment: "Deployment / Release",
  report: "Project Manager",
};
export function newRun(scenario: Scenario, settings: Settings, now = Date.now()): RunState {
  const stages = Object.fromEntries(
    stageKeys.map((key) => [
      key,
      {
        status: key === "requirements" ? "running" : "pending",
        summary:
          key === "requirements"
            ? "Analyzing the project goal and acceptance criteria."
            : "Waiting for upstream handoff.",
        startedAt: key === "requirements" ? now : null,
        retries: 0,
      },
    ]),
  ) as Record<StageKey, Stage>;
  return {
    status: "running",
    stages,
    repairs: 0,
    testsPassed: false,
    scenario,
    retryLimit: Math.min(3, Math.max(0, settings.retryLimit)),
    timeout: settings.timeout,
    approvalGate: settings.approvalGate,
    updatedAt: now,
  };
}
export function projectRequirements(name: string, description: string): string[] {
  return /student/i.test(name + description)
    ? [
        "Student registration and login",
        "Create, read, update, and delete student records",
        "Marks entry and validated grade calculation",
        "Search and filter student records",
        "Analytics and academic performance summaries",
      ]
    : [
        description,
        "Validated user inputs and accessible interfaces",
        "Persistent data model and clear API boundaries",
        "Acceptance tests for the core project workflow",
      ];
}
function deliverable(key: StageKey, name: string, description: string, state: RunState): Artifact {
  const requirements = projectRequirements(name, description);
  const heading = `# ${name}\n\nSIMULATED PLANNING ARTIFACT — no code was executed.\n\n`;
  const bodies: Record<StageKey, string> = {
    requirements:
      "## Requirements\n" +
      requirements.map((r, i) => `${i + 1}. ${r}`).join("\n") +
      "\n\n## Acceptance criteria\nEach operation validates input, preserves data, and returns an actionable error. Authentication is a proposed project feature, not implemented by this simulation.",
    architecture:
      "## Architecture proposal\nReact + TypeScript presentation layer → typed API service → PostgreSQL persistence.\n\nModules: identity, records, assessment, search, analytics. Separate validation from persistence. Protect project-level data through owner-scoped access rules.\n\n## Decisions\nUse request validation, migrations, bounded list queries, and centralized errors. This is a design proposal, not a provisioned system.",
    development:
      "## Implementation plan\n" +
      requirements.map((r, i) => `- Feature ${i + 1}: ${r}`).join("\n") +
      "\n\n## Suggested source structure\nsrc/features/\nsrc/components/\nsrc/lib/validation.ts\nsrc/lib/api.ts\n\n## Sample scaffold\n```ts\nexport type RecordInput = { name: string };\nexport function validateRecord(input: RecordInput) {\n  return input.name.trim().length > 0;\n}\n```\n\nScaffold only. No files were compiled or executed.",
    database:
      "## Schema proposal\nEntities: users, records, assessments.\n\n```sql\n-- Proposed schema only; not applied by this simulation.\nCREATE TABLE records (\n  id uuid PRIMARY KEY,\n  name text NOT NULL,\n  created_at timestamptz NOT NULL DEFAULT now()\n);\nCREATE INDEX records_name_idx ON records(name);\n```\n\nAdd owner-scoped access, foreign keys, validation, and indexes for lookup paths.",
    testing: `## Simulated acceptance tests\n${requirements.map((r) => `- ${state.testsPassed ? "PASS" : "CHECK"}: ${r}`).join("\n")}\n\nResult: ${state.testsPassed ? "12 passed, 0 failed" : "11 passed, 1 failed"} (deterministic scenario, not an executed test suite).\n${state.testsPassed ? "Release test gate is satisfied for simulation only." : "Boundary validation defect requires a repair and retest."}`,
    debugging: `## Repair attempt ${state.repairs}\nRoot cause (simulated): a boundary validation condition rejected a valid value.\nProposed repair: normalize inputs before checking bounds; add an edge-case test.\nHandoff: QA retest.\nNo source code was changed or executed.`,
    deployment:
      "## Release verification\n- Simulated tests passed\n- Planning artifacts available\n- External runtime: NOT CONNECTED\n- Deployment provider: NOT CONNECTED\n- Live URL: NONE\n\nSimulation verification complete. No application was deployed.",
    report: `## ${state.status === "needs_attention" ? "Incomplete run report" : "Completion report"}\n### Requirements covered in planning\n${requirements.map((r) => "- " + r).join("\n")}\n\n### Test summary\n${state.testsPassed ? "12 simulated checks passed" : state.stages.testing.status === "failed" ? "11 simulated checks passed, 1 failed" : "Tests not completed"}; ${state.repairs} repair attempt(s). No real tests executed.\n\n### Unresolved issues\n${stageKeys
      .filter((k) => state.stages[k].status === "failed")
      .map((k) => `${stageNames[k]}: ${state.stages[k].summary}`)
      .join(
        "\n",
      )}\nGenerated plans require engineering implementation, real testing, provider credentials, and security review.\n\n### Deployment status\n${state.status === "needs_attention" ? "Release blocked." : "Simulation verified."} NOT DEPLOYED. No external infrastructure was provisioned.`,
  };
  return {
    stage: key,
    name: `${key === "report" ? "completion-report" : key === "testing" ? `test-results-${state.repairs}` : key === "debugging" ? `repair-${state.repairs}` : key}.md`,
    content: heading + bodies[key],
  };
}
export function advanceRun(
  input: RunState,
  name: string,
  description: string,
  now = Date.now(),
): Transition {
  const state = structuredClone(input);
  const logs: Event[] = [];
  const artifacts: Artifact[] = [];
  if (state.status !== "running") return { state, logs, artifacts };
  const active = stageKeys.filter((k) => state.stages[k].status === "running");
  const emit = (key: StageKey, event: string, severity: Event["severity"], details: string) =>
    logs.push({ agent: agentNames[key], event, severity, details });
  const begin = (key: StageKey) => {
    state.stages[key] = {
      ...state.stages[key],
      status: "running",
      summary: "Simulated agent working on the next deliverable.",
      startedAt: now,
    };
    emit(key, `${stageNames[key]} started`, "info", "Simulated handoff accepted.");
  };
  for (const key of active) {
    const stage = state.stages[key];
    const elapsed = now - (stage.startedAt ?? now);
    if (elapsed > state.timeout * 1000) {
      stage.status = "failed";
      stage.summary = "Simulation stage timed out. Retry within the configured limit.";
      state.status = "needs_attention";
      emit(key, "Stage timed out", "error", stage.summary);
      break;
    }
    if (elapsed < 1600) continue;
    if (key === "testing") {
      state.testsPassed =
        state.scenario === "pass" || (state.scenario === "repair_once" && state.repairs > 0);
      if (!state.testsPassed) {
        stage.status = "failed";
        stage.summary = "11 simulated checks passed, 1 failed: boundary validation.";
        emit(key, "Test gate failed", "error", stage.summary);
        artifacts.push(deliverable(key, name, description, state));
        if (state.repairs >= state.retryLimit) {
          state.status = "needs_attention";
          emit(
            "debugging",
            "Repair limit reached",
            "error",
            `${state.repairs}/${state.retryLimit} repairs used. Release remains blocked.`,
          );
        } else begin("debugging");
        continue;
      }
    }
    if (key === "deployment" && !state.testsPassed) {
      state.status = "needs_attention";
      stage.status = "failed";
      stage.summary = "Blocked: passing tests are required.";
      emit(key, "Release blocked", "error", stage.summary);
      break;
    }
    if (key === "debugging") state.repairs += 1;
    stage.status = "passed";
    stage.summary =
      key === "testing"
        ? "12 simulated checks passed, 0 failed."
        : key === "deployment"
          ? "Simulation verified. No real deployment performed."
          : `${stageNames[key]} planning deliverable completed.`;
    artifacts.push(deliverable(key, name, description, state));
    emit(key, `${stageNames[key]} completed`, "success", stage.summary);
    if (key === "requirements") begin("architecture");
    else if (key === "architecture") {
      begin("development");
      begin("database");
    } else if (
      (key === "development" || key === "database") &&
      state.stages.development.status === "passed" &&
      state.stages.database.status === "passed"
    )
      begin("testing");
    else if (key === "debugging") begin("testing");
    else if (key === "testing") {
      if (state.stages.debugging.status === "pending") state.stages.debugging.status = "skipped";
      if (state.approvalGate) {
        state.status = "awaiting_approval";
        state.stages.deployment.summary = "Awaiting manual release verification approval.";
        emit(
          "deployment",
          "Approval required",
          "warning",
          "Approve simulated release verification to continue.",
        );
      } else begin("deployment");
    } else if (key === "deployment") begin("report");
    else if (key === "report") {
      state.status = "completed";
      emit(
        "report",
        "Run completed",
        "success",
        "Planning artifacts and final report are ready. No real application was deployed.",
      );
    }
  }
  if (state.status === "needs_attention")
    artifacts.push(deliverable("report", name, description, state));
  state.updatedAt = now;
  return { state, logs, artifacts };
}
export function controlRun(
  input: RunState,
  action: "pause" | "resume" | "retry" | "approve",
  stageKey?: StageKey,
  now = Date.now(),
): Transition {
  const state = structuredClone(input);
  if (action === "pause" && state.status === "running") state.status = "paused";
  else if (action === "resume" && state.status === "paused") {
    state.status = "running";
    for (const key of stageKeys)
      if (state.stages[key].status === "running") state.stages[key].startedAt = now;
  } else if (action === "approve" && state.status === "awaiting_approval" && state.testsPassed) {
    state.status = "running";
    state.stages.deployment.status = "running";
    state.stages.deployment.startedAt = now;
  } else if (action === "retry" && state.status === "needs_attention" && stageKey) {
    const stage = state.stages[stageKey];
    if (stage.status !== "failed") throw new Error("Only failed stages can be retried.");
    if (
      stage.retries >= state.retryLimit ||
      (stageKey === "testing" && state.repairs >= state.retryLimit)
    )
      throw new Error("Retry limit reached. Start a new run to try another scenario.");
    stage.retries += 1;
    stage.status = "running";
    stage.startedAt = now;
    state.status = "running";
  } else throw new Error("This action is not available for the current run.");
  state.updatedAt = now;
  return {
    state,
    logs: [
      {
        agent: "Project Manager",
        event: `Run ${action === "pause" ? "paused" : action === "resume" ? "resumed" : action === "approve" ? "approved" : "retry requested"}`,
        severity: "info",
        details: "Simulation control saved.",
      },
    ],
    artifacts: [],
  };
}
export function progress(state: RunState): number {
  return Math.round(
    (stageKeys.filter((k) => ["passed", "skipped"].includes(state.stages[k].status)).length /
      stageKeys.length) *
      100,
  );
}
