import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Check,
  Clock3,
  LoaderCircle,
  FileText,
  Download,
  ArrowUpRight,
  GitBranch,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AppShell,
  PageTitle,
  Status,
  Empty,
  Progress,
  agentIcons,
} from "@/components/autodev/shared";
import { dashboardQuery, pageHead } from "@/lib/autodev/query";
import { startRun, updateRun } from "@/lib/autodev/api.functions";
import {
  stageKeys,
  stageNames,
  agentNames,
  projectRequirements,
  type StageKey,
} from "@/lib/autodev/engine";
import type { SavedArtifact } from "@/lib/autodev/types";
export const Route = createFileRoute("/projects/$projectId")({
  head: () =>
    pageHead(
      "Project workspace",
      "Inspect AutoDev AI requirements, parallel development and database stages, test gates, recovery attempts, artifacts, and completion reports.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(dashboardQuery),
  component: Workspace,
});
function download(artifact: SavedArtifact) {
  const url = URL.createObjectURL(new Blob([artifact.content], { type: "text/markdown" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = artifact.name;
  link.click();
  URL.revokeObjectURL(url);
}
function Workspace() {
  const { projectId } = Route.useParams();
  const { data } = useSuspenseQuery(dashboardQuery);
  const project = data.projects.find((p) => p.id === projectId);
  const runs = data.runs.filter((r) => r.project_id === projectId);
  const [selectedRun, setSelectedRun] = useState("");
  const run = runs.find((r) => r.id === selectedRun) ?? runs[0];
  const [stage, setStage] = useState<StageKey>("requirements");
  const [view, setView] = useState<"stage" | "artifacts" | "timeline" | "report">("stage");
  const [artifact, setArtifact] = useState<SavedArtifact | null>(null);
  const client = useQueryClient();
  const start = useServerFn(startRun);
  const control = useServerFn(updateRun);
  const startMutation = useMutation({
    mutationFn: () => start({ data: { projectId } }),
    onSuccess: async (r) => {
      setSelectedRun(r.id);
      setStage("requirements");
      await client.invalidateQueries({ queryKey: dashboardQuery.queryKey });
      toast.success("Simulated run started");
    },
    onError: (e) => toast.error(e.message),
  });
  const controlMutation = useMutation({
    mutationFn: (action: "pause" | "resume" | "retry" | "approve") => {
      if (!run) throw new Error("No run selected");
      return control({ data: { runId: run.id, action, ...(action === "retry" ? { stage } : {}) } });
    },
    onSuccess: async (result) => {
      await client.invalidateQueries({ queryKey: dashboardQuery.queryKey });
      toast.success(
        result.changed ? "Run updated" : "Run changed elsewhere; refreshed saved state",
      );
    },
    onError: (e) => toast.error(e.message),
  });
  if (!project)
    return (
      <AppShell title="Project workspace">
        <Empty
          title="Project not found"
          text="This project is not available in your browser workspace."
        >
          <Button asChild>
            <Link to="/projects">Back to projects</Link>
          </Button>
        </Empty>
      </AppShell>
    );
  const artifacts = data.artifacts.filter((a) => a.run_id === run?.id);
  const logs = data.logs.filter((l) => l.run_id === run?.id);
  const stageArtifacts = artifacts.filter((a) => a.stage === stage);
  const stageState = run?.state.stages[stage];
  const terminal = !run || ["completed", "needs_attention"].includes(run.state.status);
  const requirements = projectRequirements(project.name, project.description);
  return (
    <AppShell title="Project workspace">
      <div className="mb-5 flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground">
        <Link to="/projects">Projects</Link>
        <span>/</span>
        <span>{project.name}</span>
      </div>
      <PageTitle
        title={project.name}
        subtitle="Deterministic demo execution · no real code execution or deployment"
      >
        {run && <Status value={run.state.status} />}{" "}
        {run?.state.status === "running" && (
          <Button
            variant="outline"
            disabled={controlMutation.isPending}
            onClick={() => controlMutation.mutate("pause")}
          >
            <Pause />
            Pause
          </Button>
        )}
        {run?.state.status === "paused" && (
          <Button
            disabled={controlMutation.isPending}
            onClick={() => controlMutation.mutate("resume")}
          >
            <Play />
            Resume
          </Button>
        )}
        {run?.state.status === "awaiting_approval" && (
          <Button
            disabled={controlMutation.isPending}
            onClick={() => controlMutation.mutate("approve")}
          >
            <ShieldCheck />
            Approve verification
          </Button>
        )}
        {terminal && (
          <Button disabled={startMutation.isPending} onClick={() => startMutation.mutate()}>
            <Play />
            {startMutation.isPending ? "Starting…" : run ? "New run" : "Start run"}
          </Button>
        )}
      </PageTitle>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-5 border-y border-border py-4">
        <div className="flex flex-wrap gap-2">
          {[
            project.preferences.frontend,
            project.preferences.backend,
            project.preferences.database,
          ].map((p, i) => (
            <span key={i} className="tech-tag">
              {p}
            </span>
          ))}
          <span className="tech-tag">
            {project.preferences.scenario === "repair_once"
              ? "Recoverable failure"
              : project.preferences.scenario === "pass"
                ? "Passing scenario"
                : "Persistent failure"}
          </span>
        </div>
        {runs.length > 0 && (
          <select
            className="field max-w-64 text-xs"
            aria-label="Select run"
            value={run?.id ?? ""}
            onChange={(e) => setSelectedRun(e.target.value)}
          >
            {runs.map((r, i) => (
              <option key={r.id} value={r.id}>
                Run {runs.length - i} · {r.state.status.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        )}
      </div>
      {run && (
        <div className="mb-6">
          <Progress run={run} />
          <div className="mt-3 flex flex-wrap justify-between gap-3 text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <GitBranch size={12} />
              Development and database run in parallel
            </span>
            <span>
              Repair attempts{" "}
              <span className="font-mono text-foreground">
                {run.state.repairs}/{run.state.retryLimit}
              </span>{" "}
              · timeout {run.state.timeout}s
            </span>
          </div>
        </div>
      )}
      {run?.state.status === "needs_attention" && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-md border border-destructive/30 bg-destructive/5 p-4"
        >
          <TriangleAlert size={18} className="shrink-0 text-destructive" />
          <div>
            <div className="text-xs font-semibold text-destructive">This run needs attention</div>
            <p className="mt-2 text-xs leading-6 text-muted-foreground">
              {run.state.repairs >= run.state.retryLimit
                ? "The repair limit was reached. Release is blocked; no deployment occurred. Start a new run to try again."
                : "A simulation stage failed or timed out. Select the failed stage to review and retry within the configured limit."}
            </p>
          </div>
        </div>
      )}
      {run?.state.status === "awaiting_approval" && (
        <div className="mb-6 rounded-md border border-primary/30 bg-primary/5 p-4 text-xs">
          Simulated tests passed. Manual approval is required before release verification. No real
          deployment will occur.
        </div>
      )}
      <div className="workspace-grid">
        <section className="panel">
          <div className="panel-heading">
            <h2 className="panel-title">Execution pipeline</h2>
            <span className="tech-tag">08</span>
          </div>
          <div className="stage-list">
            {stageKeys.map((key, index) => {
              const Icon = agentIcons[key] ?? FileText;
              const status = run?.state.stages[key].status ?? "pending";
              return (
                <Button
                  variant="ghost"
                  key={key}
                  className={`stage-row h-auto justify-start whitespace-normal rounded-none ${stage === key && view === "stage" ? "selected" : ""}`}
                  onClick={() => {
                    setStage(key);
                    setView("stage");
                  }}
                >
                  <div className="stage-number">{String(index + 1).padStart(2, "0")}</div>
                  {status === "passed" ? (
                    <Check className="text-success" />
                  ) : status === "running" ? (
                    <LoaderCircle className="spin text-primary" />
                  ) : (
                    <Icon />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-xs">{stageNames[key]}</div>
                    <div className="mt-1 text-[9px] text-muted-foreground">
                      {key === "development" || key === "database"
                        ? "Parallel stage"
                        : agentNames[key]}
                    </div>
                  </div>
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${status === "passed" ? "bg-success" : status === "failed" ? "bg-destructive" : status === "running" ? "bg-primary" : "bg-border"}`}
                    aria-label={status}
                  />
                </Button>
              );
            })}
          </div>
        </section>
        <section className="min-w-0">
          <div className="mb-5 flex flex-wrap gap-1 border-b border-border pb-3">
            {(
              [
                { id: "stage", label: "Stage details", icon: GitBranch },
                { id: "artifacts", label: `Artifacts (${artifacts.length})`, icon: FileText },
                { id: "timeline", label: "Timeline", icon: Clock3 },
                { id: "report", label: "Final report", icon: ShieldCheck },
              ] as const
            ).map((t) => (
              <Button
                key={t.id}
                variant={view === t.id ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setView(t.id)}
              >
                <t.icon />
                {t.label}
              </Button>
            ))}
          </div>
          {view === "stage" && (
            <>
              <div className="mb-5 flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">{stageNames[stage]}</h2>
                <Status value={stageState?.status ?? "pending"} />
              </div>
              <p className="mb-5 text-xs leading-6 text-muted-foreground">
                {stageState?.summary ?? "Start a run to create the simulated planning deliverable."}
              </p>
              {stageState?.status === "failed" && run?.state.status === "needs_attention" && (
                <Button
                  variant="outline"
                  className="mb-5"
                  disabled={
                    controlMutation.isPending ||
                    stageState.retries >= run.state.retryLimit ||
                    (stage === "testing" && run.state.repairs >= run.state.retryLimit)
                  }
                  onClick={() => controlMutation.mutate("retry")}
                >
                  <RotateCcw />
                  Retry failed stage ({stageState.retries}/{run.state.retryLimit})
                </Button>
              )}
              {stage === "requirements" && (
                <div className="mb-6">
                  <h3 className="mb-3 text-xs font-semibold">Project goal</h3>
                  <p className="text-xs leading-7 text-muted-foreground">{project.description}</p>
                  <h3 className="mb-3 mt-6 text-xs font-semibold">Planned coverage</h3>
                  {requirements.map((r) => (
                    <div
                      key={r}
                      className="flex items-start gap-3 border-b border-border py-3 text-xs leading-6"
                    >
                      <Check size={14} className="mt-1 shrink-0 text-primary" />
                      {r}
                    </div>
                  ))}
                </div>
              )}
              {stageArtifacts.length ? (
                stageArtifacts.map((a) => (
                  <div className="panel mb-4" key={a.id}>
                    <div className="panel-heading">
                      <div className="panel-title">
                        <FileText size={14} className="text-primary" />
                        {a.name}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Download ${a.name}`}
                        onClick={() => download(a)}
                      >
                        <Download />
                      </Button>
                    </div>
                    <pre className="artifact-text">{a.content}</pre>
                  </div>
                ))
              ) : (
                <div className="flex items-center gap-3 border-t border-border py-5 text-xs text-muted-foreground">
                  <FileText size={16} />
                  No saved artifacts for this stage yet.
                </div>
              )}
            </>
          )}
          {view === "artifacts" &&
            (artifacts.length ? (
              <div className="panel">
                {artifacts.map((a) => (
                  <div
                    className="flex items-center justify-between gap-3 border-b border-border p-4 last:border-0"
                    key={a.id}
                  >
                    <Button
                      variant="ghost"
                      className="h-auto min-w-0 justify-start whitespace-normal text-left"
                      onClick={() => setArtifact(a)}
                    >
                      <FileText className="text-primary" />
                      <span>
                        <span className="block text-xs">{a.name}</span>
                        <span className="mt-1 block text-[10px] text-muted-foreground">
                          {a.stage} · Simulated artifact
                        </span>
                      </span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Download ${a.name}`}
                      onClick={() => download(a)}
                    >
                      <Download />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <Empty
                title="No artifacts yet"
                text="Saved planning artifacts appear as the run progresses."
              />
            ))}
          {view === "timeline" &&
            (logs.length ? (
              <div className="panel px-5">
                {[...logs].reverse().map((l) => (
                  <div key={l.id} className="border-b border-border py-5 last:border-0">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-medium">{l.event}</span>
                      <Status value={l.severity} />
                    </div>
                    <p className="text-[11px] leading-6 text-muted-foreground">{l.details}</p>
                    <div className="mt-2 font-mono text-[9px] text-muted-foreground">
                      {new Date(l.created_at).toLocaleTimeString()} · {l.agent}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <Empty
                title="No run activity yet"
                text="Start a simulation to create a saved execution timeline."
              />
            ))}
          {view === "report" &&
            (run?.state.status === "completed" ? (
              <div className="panel">
                <div className="panel-heading">
                  <h2 className="panel-title">
                    <ShieldCheck size={16} className="text-success" />
                    Simulation complete
                  </h2>
                  <Status value="completed" />
                </div>
                <pre className="artifact-text">
                  {artifacts.find((a) => a.stage === "report")?.content ?? "Report not available."}
                </pre>
                <div className="border-t border-border p-4 text-xs text-warning">
                  Deployment status: NOT DEPLOYED · no external provider connected.
                </div>
              </div>
            ) : run?.state.status === "needs_attention" ? (
              <div className="panel p-6">
                <h2 className="mb-4 text-base font-semibold">Incomplete run report</h2>
                <p className="mb-5 text-xs leading-6 text-muted-foreground">
                  Requirements planned: {requirements.length}. Simulated test result:{" "}
                  {run.state.testsPassed
                    ? "12 passed, 0 failed"
                    : run.state.stages.testing.status === "failed"
                      ? "11 passed, 1 failed"
                      : "Not completed"}
                  . Repair attempts: {run.state.repairs}/{run.state.retryLimit}.
                </p>
                <h3 className="mb-2 text-xs font-semibold">Unresolved issues</h3>
                {stageKeys
                  .filter((k) => run.state.stages[k].status === "failed")
                  .map((k) => (
                    <p key={k} className="mb-3 text-xs text-destructive">
                      {stageNames[k]}: {run.state.stages[k].summary}
                    </p>
                  ))}
                <p className="mt-5 text-xs text-warning">Release blocked. NOT DEPLOYED.</p>
              </div>
            ) : (
              <Empty
                title="Final report pending"
                text="The final report requires passing simulated tests and release verification."
              />
            ))}
        </section>
      </div>
      <Dialog
        open={artifact !== null}
        onOpenChange={(open) => {
          if (!open) setArtifact(null);
        }}
      >
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{artifact?.name}</DialogTitle>
            <DialogDescription>
              Saved simulated planning artifact. No source code was executed.
            </DialogDescription>
          </DialogHeader>
          <pre className="artifact-text">{artifact?.content}</pre>
          {artifact && (
            <Button onClick={() => download(artifact)}>
              <Download />
              Download artifact
            </Button>
          )}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
