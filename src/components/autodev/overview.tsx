import { Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Plus,
  ArrowUpRight,
  FolderKanban,
  Activity,
  CircleCheck,
  TriangleAlert,
  Play,
  Clock3,
  GitBranch,
  FlaskConical,
  ArrowRight,
  Check,
  Bot,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { dashboardQuery } from "@/lib/autodev/query";
import { loadDemo, startRun } from "@/lib/autodev/api.functions";
import { AppShell, PageTitle, Status, Pipeline, Progress, AgentCard, agentOrder } from "./shared";
export function Overview() {
  const { data } = useSuspenseQuery(dashboardQuery);
  const navigate = useNavigate();
  const client = useQueryClient();
  const load = useServerFn(loadDemo);
  const start = useServerFn(startRun);
  const demo = useMutation({
    mutationFn: async () => {
      const project = await load();
      await start({ data: { projectId: project.id } });
      return project;
    },
    onSuccess: async (p) => {
      await client.invalidateQueries({ queryKey: dashboardQuery.queryKey });
      toast.success("Demo simulation started");
      await navigate({ to: "/projects/$projectId", params: { projectId: p.id } });
    },
    onError: (e) => toast.error(e.message),
  });
  const run =
    data.runs.find(
      (r) =>
        r.state.status === "running" ||
        r.state.status === "paused" ||
        r.state.status === "awaiting_approval",
    ) ?? data.runs[0];
  const project = data.projects.find((p) => p.id === run?.project_id) ?? data.projects[0];
  const mission = project ?? data.demo;
  const stats = [
    {
      label: "Total projects",
      value: data.projects.length,
      icon: FolderKanban,
      tone: "violet",
      sub: "In your workspace",
    },
    {
      label: "Active runs",
      value: data.runs.filter((r) =>
        ["running", "paused", "awaiting_approval"].includes(r.state.status),
      ).length,
      icon: Activity,
      tone: "cyan",
      sub: "Across all projects",
    },
    {
      label: "Completed runs",
      value: data.runs.filter((r) => r.state.status === "completed").length,
      icon: CircleCheck,
      tone: "green",
      sub: "Simulations verified",
    },
    {
      label: "Failed tasks",
      value: data.runs.reduce(
        (n, r) => n + Object.values(r.state.stages).filter((s) => s.status === "failed").length,
        0,
      ),
      icon: TriangleAlert,
      tone: "amber",
      sub: "Require your attention",
    },
  ];
  return (
    <AppShell title="Overview">
      <PageTitle title="Overview" subtitle="Your workspace. Every agent. One clear picture.">
        <Button asChild>
          <Link to="/projects/new">
            <Plus />
            New project
          </Link>
        </Button>
      </PageTitle>
      <div className="stats-grid">
        {stats.map((s) => (
          <div className="panel stat-card" key={s.label}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">{s.label}</span>
              <div className={`stat-icon tone-${s.tone}`}>
                <s.icon size={16} />
              </div>
            </div>
            <div className="stat-value">{String(s.value).padStart(2, "0")}</div>
            <div className="stat-bottom">
              {s.value > 0 && (
                <span className={`text-${s.tone === "green" ? "success" : "primary"}`}>
                  <ArrowUpRight size={12} />
                </span>
              )}
              {s.sub}
            </div>
          </div>
        ))}
      </div>
      <div className="overview-middle">
        <section className="panel mission">
          <div className="panel-heading">
            <h2 className="panel-title">
              <GitBranch size={16} className="text-primary" />
              {project ? "Current mission" : "Suggested mission"}
            </h2>
            <Status
              value={run?.state.status ?? "pending"}
              label={run ? undefined : "Ready to launch"}
            />
          </div>
          <div className="mission-body">
            <div className="flex items-center gap-2">
              <span className="eyebrow">{project ? "PROJECT WORKSPACE" : "STARTER PROJECT"}</span>
              <span className="tech-tag">
                <FlaskConical size={10} />
                Demo execution
              </span>
            </div>
            <h3 className="mission-name">{mission.name}</h3>
            <p className="max-w-2xl text-xs leading-6 text-muted-foreground">
              {mission.description}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {[
                mission.preferences.frontend,
                mission.preferences.backend,
                mission.preferences.database,
              ].map((t, i) => (
                <span className="tech-tag" key={i}>
                  {t}
                </span>
              ))}
            </div>
            <div className="mt-6">
              <Progress {...(run ? { run } : {})} />
            </div>
            <Pipeline {...(run ? { run } : {})} />
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Bot size={12} />8 specialist agents
              </span>
              <span className="flex items-center gap-1.5">
                <GitBranch size={12} />
                Parallel development & database
              </span>
              <span className="flex items-center gap-1.5">
                <Clock3 size={12} />
                Max. 3 repair attempts
              </span>
            </div>
          </div>
          <div className="mission-footer">
            <span className="flex items-center gap-2 text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              {run
                ? run.state.status === "completed"
                  ? "Final report is ready"
                  : "All agent actions are simulated"
                : "A new idea, ready for a plan"}
            </span>
            {project ? (
              <Button asChild variant="secondary" size="sm">
                <Link to="/projects/$projectId" params={{ projectId: project.id }}>
                  Open workspace
                  <ArrowUpRight />
                </Link>
              </Button>
            ) : (
              <Button size="sm" disabled={demo.isPending} onClick={() => demo.mutate()}>
                <Play />
                {demo.isPending ? "Starting…" : "Start demo run"}
              </Button>
            )}
          </div>
        </section>
        <section className="panel">
          <div className="panel-heading">
            <h2 className="panel-title">Recent activity</h2>
            <Link to="/activity" className="text-muted-foreground" aria-label="View all activity">
              <ArrowUpRight size={16} />
            </Link>
          </div>
          {data.logs.length ? (
            <div className="activity-list">
              {data.logs.slice(0, 4).map((log) => (
                <div className="activity-item" key={log.id}>
                  <span className={`activity-dot ${log.severity}`} />
                  <div>
                    <div className="activity-title">{log.event}</div>
                    <div className="activity-meta">{log.agent}</div>
                    <div className="mt-1 text-[9px] text-muted-foreground">
                      {new Date(log.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-5 py-5">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-secondary">
                <Activity className="text-muted-foreground" size={22} />
              </div>
              <h3 className="text-xs font-semibold">A clean slate.</h3>
              <p className="mt-2 text-[11px] leading-6 text-muted-foreground">
                Your first mission is waiting. Agent handoffs and run updates will appear here.
              </p>
              <div className="mt-6 space-y-4 border-t border-border pt-5">
                {[
                  "8 agents on standby",
                  "Cloud storage connected",
                  "Safe simulation environment",
                ].map((t) => (
                  <div
                    key={t}
                    className="flex items-center gap-2 text-[10px] text-muted-foreground"
                  >
                    <Check size={12} className="text-success" />
                    {t}
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="border-t border-border px-5 py-3">
            <Link
              to="/activity"
              className="flex items-center justify-between text-[10px] text-muted-foreground"
            >
              View activity log
              <ArrowRight size={12} />
            </Link>
          </div>
        </section>
      </div>
      <section>
        <div className="section-heading">
          <div className="flex items-center gap-2">
            <h2>Specialist agents</h2>
            <span className="tech-tag">08</span>
          </div>
          <Link to="/agents" className="flex items-center gap-1 text-[11px] text-muted-foreground">
            Meet the team
            <ArrowUpRight size={13} />
          </Link>
        </div>
        <div className="agents-grid">
          {agentOrder
            .map((id) => data.agents.find((a) => a.id === id))
            .filter((a) => a !== undefined)
            .map((agent) => (
              <AgentCard key={agent.id} agent={agent} {...(run ? { run } : {})} />
            ))}
        </div>
      </section>
    </AppShell>
  );
}
