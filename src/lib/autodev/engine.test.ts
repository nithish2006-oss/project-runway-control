import { describe, expect, it } from "vitest";
import { advanceRun, controlRun, defaultSettings, newRun, type RunState } from "./engine";
function finish(input: RunState) {
  let state = input;
  let now = state.updatedAt;
  for (let i = 0; i < 35 && state.status === "running"; i++) {
    now += 2000;
    state = advanceRun(
      state,
      "Student Management System",
      "Student registration, marks and analytics",
      now,
    ).state;
  }
  return state;
}
describe("deterministic orchestration rules", () => {
  it("represents development and database as parallel stages", () => {
    let state = newRun("pass", defaultSettings, 0);
    state = advanceRun(state, "Project", "Goal", 2000).state;
    state = advanceRun(state, "Project", "Goal", 4000).state;
    expect(state.stages.development.status).toBe("running");
    expect(state.stages.database.status).toBe("running");
  });
  it("requires passing tests before deployment can complete", () => {
    const state = newRun("always_fail", defaultSettings, 0);
    state.stages.requirements.status = "passed";
    state.stages.deployment.status = "running";
    state.stages.deployment.startedAt = 0;
    const result = advanceRun(state, "Project", "Goal", 2000);
    expect(result.state.stages.deployment.status).toBe("failed");
    expect(result.state.status).toBe("needs_attention");
  });
  it("routes a test failure through debugging and retest before completing", () => {
    const state = finish(newRun("repair_once", defaultSettings, 0));
    expect(state.repairs).toBe(1);
    expect(state.testsPassed).toBe(true);
    expect(state.stages.debugging.status).toBe("passed");
    expect(state.stages.deployment.status).toBe("passed");
    expect(state.status).toBe("completed");
  });
  it("stops after a maximum of 3 repair attempts and marks needs_attention", () => {
    const state = finish(newRun("always_fail", defaultSettings, 0));
    expect(state.repairs).toBe(3);
    expect(state.status).toBe("needs_attention");
    expect(state.stages.deployment.status).toBe("pending");
    expect(() => controlRun(state, "retry", "testing", 30000)).toThrow("Retry limit reached");
  });
  it("honors a configured lower repair limit", () => {
    const state = finish(newRun("always_fail", { ...defaultSettings, retryLimit: 1 }, 0));
    expect(state.repairs).toBe(1);
    expect(state.status).toBe("needs_attention");
  });
  it("does not advance a paused run and resumes without counting paused time", () => {
    const paused = controlRun(newRun("pass", defaultSettings, 0), "pause", undefined, 1000).state;
    expect(advanceRun(paused, "Project", "Goal", 90000).state.stages.requirements.status).toBe(
      "running",
    );
    const resumed = controlRun(paused, "resume", undefined, 90000).state;
    expect(resumed.stages.requirements.startedAt).toBe(90000);
    expect(advanceRun(resumed, "Project", "Goal", 92000).state.stages.requirements.status).toBe(
      "passed",
    );
  });
  it("requires manual approval when the approval gate is enabled", () => {
    const state = finish(newRun("pass", { ...defaultSettings, approvalGate: true }, 0));
    expect(state.status).toBe("awaiting_approval");
    expect(state.stages.deployment.status).toBe("pending");
    const approved = controlRun(state, "approve", undefined, state.updatedAt).state;
    expect(finish(approved).status).toBe("completed");
  });
  it("limits retries of a timed-out stage", () => {
    let state = newRun("pass", { ...defaultSettings, retryLimit: 1, timeout: 5 }, 0);
    state = advanceRun(state, "Project", "Goal", 6000).state;
    expect(state.status).toBe("needs_attention");
    state = controlRun(state, "retry", "requirements", 6000).state;
    state = advanceRun(state, "Project", "Goal", 12000).state;
    expect(() => controlRun(state, "retry", "requirements", 12000)).toThrow("Retry limit reached");
  });
  it("persists an honest incomplete report when the repair limit is exhausted", () => {
    let state = newRun("always_fail", defaultSettings, 0);
    let report = "";
    for (let now = 2000; now <= 60000 && state.status === "running"; now += 2000) {
      const next = advanceRun(
        state,
        "Student Management System",
        "Student records and analytics",
        now,
      );
      state = next.state;
      report = next.artifacts.find((a) => a.stage === "report")?.content ?? report;
    }
    expect(state.repairs).toBe(3);
    expect(report).toContain("11 simulated checks passed, 1 failed");
    expect(report).toContain("Release blocked. NOT DEPLOYED.");
  });
  it("clamps repair attempts to three even when given a larger setting", () => {
    const state = finish(newRun("always_fail", { ...defaultSettings, retryLimit: 10 }, 0));
    expect(state.retryLimit).toBe(3);
    expect(state.repairs).toBe(3);
    expect(state.status).toBe("needs_attention");
  });
  it("does not tick terminal or approval-waiting runs", () => {
    const state = finish(newRun("always_fail", defaultSettings, 0));
    expect(advanceRun(state, "Project", "Goal", 100000).logs).toEqual([]);
  });
});
