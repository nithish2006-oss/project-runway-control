import { createServerFn } from "@tanstack/react-start";
import {
  getCookie,
  setCookie,
  setResponseHeader,
  getRequestUrl,
} from "@tanstack/react-start/server";
import { z } from "zod";
import {
  advanceRun,
  controlRun,
  defaultSettings,
  newRun,
  stageKeys,
  type RunState,
  type Settings,
} from "./engine";
import type { DashboardData, Preferences } from "./types";
import type { Json } from "@/integrations/supabase/types";
async function workspace() {
  setResponseHeader("Cache-Control", "private, no-store");
  let token = getCookie("autodev_workspace");
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
    setCookie("autodev_workspace", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: getRequestUrl().protocol === "https:",
      path: "/",
      maxAge: 31536000,
    });
  }
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  const key = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  return { db, key };
}
function check(error: { message: string } | null) {
  if (error) {
    console.error("Workspace persistence error:", error.message);
    throw new Error("Unable to save or load workspace data. Please try again.");
  }
}
export const getDashboard = createServerFn({ method: "GET" }).handler(
  async (): Promise<DashboardData> => {
    const { db, key } = await workspace();
    const [projectsResult, agentsResult, settingsResult, demoResult] = await Promise.all([
      db
        .from("projects")
        .select("id,name,description,preferences,created_at")
        .eq("workspace_key", key)
        .order("created_at", { ascending: false })
        .limit(100),
      db.from("agent_definitions").select("*").order("id").limit(8),
      db.from("workspace_settings").select("config").eq("workspace_key", key).maybeSingle(),
      db
        .from("demo_templates")
        .select("name,description,preferences")
        .eq("id", "student-management")
        .single(),
    ]);
    for (const r of [projectsResult, agentsResult, settingsResult, demoResult]) check(r.error);
    const projects = projectsResult.data ?? [];
    const ids = projects.map((p) => p.id);
    const runsResult = ids.length
      ? await db
          .from("runs")
          .select("*")
          .in("project_id", ids)
          .order("created_at", { ascending: false })
          .limit(100)
      : { data: [], error: null };
    check(runsResult.error);
    const runs = runsResult.data ?? [];
    const runIds = runs.map((r) => r.id);
    const [logsResult, artifactsResult] = runIds.length
      ? await Promise.all([
          db
            .from("activity_logs")
            .select("*")
            .in("run_id", runIds)
            .order("created_at", { ascending: false })
            .limit(200),
          db
            .from("artifacts")
            .select("*")
            .in("run_id", runIds)
            .order("created_at", { ascending: false })
            .limit(200),
        ])
      : [
          { data: [], error: null },
          { data: [], error: null },
        ];
    check(logsResult.error);
    check(artifactsResult.error);
    if (!demoResult.data) throw new Error("Demo template is unavailable.");
    return {
      projects,
      runs,
      agents: agentsResult.data ?? [],
      settings: {
        ...defaultSettings,
        ...((settingsResult.data?.config as unknown as Settings) ?? {}),
      },
      demo: demoResult.data,
      logs: logsResult.data ?? [],
      artifacts: artifactsResult.data ?? [],
    } as unknown as DashboardData;
  },
);
const projectSchema = z.object({
  name: z.string().trim().min(3).max(80),
  description: z.string().trim().min(20).max(4000),
  preferences: z.object({
    frontend: z.enum(["React + TypeScript", "React"]),
    backend: z.enum(["TypeScript", "None"]),
    database: z.enum(["PostgreSQL", "None"]),
    scenario: z.enum(["repair_once", "pass", "always_fail"]),
  }),
});
export const createProject = createServerFn({ method: "POST" })
  .inputValidator(projectSchema)
  .handler(async ({ data }) => {
    const { db, key } = await workspace();
    const result = await db
      .from("projects")
      .insert({
        ...data,
        workspace_key: key,
        preferences: data.preferences as unknown as NonNullable<Json>,
      })
      .select("id")
      .single();
    check(result.error);
    if (!result.data) throw new Error("Project was not created.");
    return result.data;
  });
export const loadDemo = createServerFn({ method: "POST" }).handler(async () => {
  const { db, key } = await workspace();
  const demo = await db
    .from("demo_templates")
    .select("name,description,preferences")
    .eq("id", "student-management")
    .single();
  check(demo.error);
  if (!demo.data) throw new Error("Demo unavailable.");
  const result = await db
    .from("projects")
    .insert({ ...demo.data, workspace_key: key })
    .select("id")
    .single();
  check(result.error);
  if (!result.data) throw new Error("Unable to load demo.");
  return result.data;
});
export const startRun = createServerFn({ method: "POST" })
  .inputValidator(z.object({ projectId: z.uuid() }))
  .handler(async ({ data }) => {
    const { db, key } = await workspace();
    const project = await db
      .from("projects")
      .select("id,preferences")
      .eq("id", data.projectId)
      .eq("workspace_key", key)
      .single();
    check(project.error);
    if (!project.data) throw new Error("Project not found.");
    const settingsResult = await db
      .from("workspace_settings")
      .select("config")
      .eq("workspace_key", key)
      .maybeSingle();
    check(settingsResult.error);
    const settings = {
      ...defaultSettings,
      ...((settingsResult.data?.config as unknown as Settings) ?? {}),
    };
    const state = newRun((project.data.preferences as unknown as Preferences).scenario, settings);
    const result = await db.rpc("start_simulation", {
      p_project_id: project.data.id,
      p_workspace_key: key,
      p_state: state as unknown as Json,
    });
    if (result.error?.code === "23505") throw new Error("This project already has an active run.");
    check(result.error);
    if (!result.data) throw new Error("Run could not be started.");
    return { id: result.data };
  });
export const updateRun = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      runId: z.uuid(),
      action: z.enum(["tick", "pause", "resume", "retry", "approve"]),
      stage: z.enum(stageKeys).optional(),
    }),
  )
  .handler(async ({ data }) => {
    const { db, key } = await workspace();
    const result = await db
      .from("runs")
      .select("*,projects!inner(name,description,workspace_key)")
      .eq("id", data.runId)
      .eq("projects.workspace_key", key)
      .single();
    check(result.error);
    if (!result.data) throw new Error("Run not found.");
    const row = result.data;
    const state = row.state as unknown as RunState;
    const transition =
      data.action === "tick"
        ? advanceRun(state, row.projects.name, row.projects.description)
        : controlRun(state, data.action, data.stage);
    if (!transition.logs.length) return { changed: false };
    const commit = await db.rpc("commit_simulation", {
      p_run_id: row.id,
      p_workspace_key: key,
      p_revision: row.revision,
      p_state: transition.state as unknown as Json,
      p_logs: transition.logs as unknown as Json,
      p_artifacts: transition.artifacts as unknown as Json,
    });
    check(commit.error);
    return { changed: Boolean(commit.data) };
  });
export const saveSettings = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      retryLimit: z.number().int().min(0).max(3),
      timeout: z.number().int().min(5).max(120),
      approvalGate: z.boolean(),
    }),
  )
  .handler(async ({ data }) => {
    const { db, key } = await workspace();
    const result = await db
      .from("workspace_settings")
      .upsert({ workspace_key: key, config: data as unknown as NonNullable<Json> });
    check(result.error);
    return { ok: true };
  });
