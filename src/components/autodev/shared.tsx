import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  LayoutDashboard,
  FolderKanban,
  Bot,
  ScrollText,
  Settings2,
  Plus,
  ChevronRight,
  ChevronDown,
  PanelLeft,
  Bell,
  Zap,
  FlaskConical,
  ShieldCheck,
  X,
  Network,
  ClipboardList,
  Boxes,
  Code2,
  Database,
  TestTube2,
  Wrench,
  Rocket,
  FileCheck2,
  ArrowUpRight,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { dashboardQuery } from "@/lib/autodev/query";
import { updateRun } from "@/lib/autodev/api.functions";
import { stageKeys, stageNames, progress, type StageKey } from "@/lib/autodev/engine";
import type { Agent, Run } from "@/lib/autodev/types";
export const agentOrder = [
  "orchestrator",
  "requirements",
  "architecture",
  "development",
  "database",
  "testing",
  "debugging",
  "deployment",
];
export const agentIcons: Record<string, LucideIcon> = {
  orchestrator: Network,
  requirements: ClipboardList,
  architecture: Boxes,
  development: Code2,
  database: Database,
  testing: TestTube2,
  debugging: Wrench,
  deployment: Rocket,
  report: FileCheck2,
};
export const agentTones: Record<string, string> = {
  orchestrator: "violet",
  requirements: "cyan",
  architecture: "pink",
  development: "violet",
  database: "cyan",
  testing: "green",
  debugging: "amber",
  deployment: "green",
};
export function Status({ value, label }: { value: string; label?: string | undefined }) {
  return (
    <span className={`status-badge status-${value}`}>
      {label ?? value.replaceAll("_", " ").replace(/^./, (c) => c.toUpperCase())}
    </span>
  );
}
export function PageTitle({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-title-row [&>div]:min-w-0">
      <div>
        <h1 className="page-title break-words">{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}
export function Empty({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <FolderKanban size={28} />
      <h3>{title}</h3>
      <p>{text}</p>
      <div className="mt-5 flex justify-center gap-2">{children}</div>
    </div>
  );
}
export function Progress({ run }: { run?: Run }) {
  const value = run ? progress(run.state) : 0;
  return (
    <div>
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-muted-foreground">
          {run
            ? run.state.status === "completed"
              ? "Simulation complete"
              : "Pipeline progress"
            : "Ready to start"}
        </span>
        <span className="font-mono">{value}%</span>
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
export function Pipeline({ run }: { run?: Run }) {
  return (
    <div className="pipeline">
      {stageKeys
        .filter((k) => k !== "report")
        .map((key) => {
          const Icon = agentIcons[key] ?? Zap;
          return (
            <div className="pipeline-step" key={key}>
              <div
                className={`pipeline-node ${run?.state.stages[key].status ?? ""}`}
                title={`${stageNames[key]}: ${run?.state.stages[key].status ?? "pending"}`}
              >
                <Icon size={16} />
              </div>
              <div className="pipeline-label">
                {key === "deployment" ? "Release" : stageNames[key]}
              </div>
            </div>
          );
        })}
    </div>
  );
}
export function AgentCard({
  agent,
  run,
  detailed = false,
}: {
  agent: Agent;
  run?: Run;
  detailed?: boolean;
}) {
  const Icon = agentIcons[agent.id] ?? Bot;
  const stage = agent.id === "orchestrator" ? undefined : run?.state.stages[agent.id as StageKey];
  const status =
    agent.id === "orchestrator" && run
      ? run.state.status === "completed"
        ? "passed"
        : run.state.status === "needs_attention"
          ? "failed"
          : run.state.status === "running"
            ? "running"
            : run.state.status === "paused"
              ? "paused"
              : "awaiting_approval"
      : stage?.status === "running"
        ? "running"
        : stage?.status === "passed"
          ? "passed"
          : stage?.status === "failed"
            ? "failed"
            : "idle";
  return (
    <article className="panel agent-card">
      <div className="flex items-center justify-between gap-2">
        <div className={`agent-icon tone-${agentTones[agent.id] ?? "violet"}`}>
          <Icon size={18} />
        </div>
        <Status
          value={status}
          label={status === "running" ? "Working" : status === "passed" ? "Done" : undefined}
        />
      </div>
      <h3 className="agent-name">{agent.name}</h3>
      <p className="agent-role">{agent.role}</p>
      {detailed && (
        <div className="agent-details">
          {[
            ["Input", agent.input],
            ["Decision responsibility", agent.decision],
            ["Output", agent.output],
          ].map(([label, value]) => (
            <div key={label}>
              <div className="detail-label">{label}</div>
              <p className="detail-value">{value}</p>
            </div>
          ))}
        </div>
      )}
      <div className="agent-handoff">
        <ArrowUpRight size={12} />
        <span>{agent.handoff}</span>
      </div>
    </article>
  );
}
const navigation = [
  { label: "Overview", to: "/", icon: LayoutDashboard },
  { label: "Projects", to: "/projects", icon: FolderKanban },
  { label: "Agents", to: "/agents", icon: Bot },
  { label: "Activity & logs", to: "/activity", icon: ScrollText },
  { label: "Settings", to: "/settings", icon: Settings2 },
] as const;
export function AppShell({ children, title }: { children: ReactNode; title: string }) {
  const { data } = useSuspenseQuery(dashboardQuery);
  const queryClient = useQueryClient();
  const update = useServerFn(updateRun);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const busy = useRef(false);
  const [engineError, setEngineError] = useState(false);
  const runningIds = data.runs
    .filter((r) => r.state.status === "running")
    .map((r) => r.id)
    .join(",");
  useEffect(() => {
    if (!runningIds || engineError) return;
    const timer = setInterval(async () => {
      if (busy.current || document.visibilityState !== "visible") return;
      busy.current = true;
      try {
        for (const runId of runningIds.split(","))
          await update({ data: { runId, action: "tick" } });
        await queryClient.invalidateQueries({ queryKey: dashboardQuery.queryKey });
      } catch {
        setEngineError(true);
        toast.error("Simulation connection interrupted. Refresh to reconnect.");
      } finally {
        busy.current = false;
      }
    }, 2200);
    return () => clearInterval(timer);
  }, [runningIds, update, queryClient, engineError]);
  function toggleSidebar() {
    if (window.innerWidth <= 800) setMobile((m) => !m);
    else setCollapsed((c) => !c);
  }
  return (
    <div className="app-layout">
      {mobile && <div className="mobile-backdrop" onClick={() => setMobile(false)} />}
      <aside
        className={`app-sidebar ${collapsed ? "collapsed" : ""} ${mobile ? "mobile-open" : ""}`}
        aria-label="Main navigation"
      >
        <Link to="/" className="sidebar-brand">
          <img src="/autodev-mark.svg" alt="" />
          <div className="sidebar-copy">
            <div className="brand-name">
              AutoDev <span>AI</span>
            </div>
            <div className="brand-caption">Engineering, orchestrated.</div>
          </div>
        </Link>
        <Button
          className="workspace-button"
          variant="secondary"
          onClick={() =>
            toast.info(
              "This workspace is private to this browser. Clearing cookies removes access. No account is connected.",
            )
          }
        >
          <span className="workspace-initial">W</span>
          <span className="flex-1 text-left text-xs">My workspace</span>
          <ChevronDown size={13} />
        </Button>
        <div className="sidebar-section-label">WORKSPACE</div>
        <nav>
          {navigation.map((item) => {
            const active = item.to === "/" ? path === "/" : path.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                title={collapsed ? item.label : undefined}
                onClick={() => setMobile(false)}
                className={`nav-link ${active ? "active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                <item.icon />
                <span className="nav-label">{item.label}</span>
                {item.to === "/projects" && (
                  <span className="nav-count sidebar-copy">{data.projects.length}</span>
                )}
                {item.to === "/agents" && <span className="nav-count sidebar-copy">8</span>}
              </Link>
            );
          })}
        </nav>
        <div className="mt-5 border-t border-border pt-5">
          <Button asChild className="w-full" variant="outline">
            <Link to="/projects/new" onClick={() => setMobile(false)}>
              <Plus />
              <span className="sidebar-copy">New project</span>
            </Link>
          </Button>
        </div>
        <div className="environment-card">
          <div className="flex items-center gap-2 text-xs">
            <FlaskConical size={14} className="text-primary" />
            <span>Simulation mode</span>
            <span className="ml-auto h-1.5 w-1.5 rounded-full bg-success" />
          </div>
          <p>
            Deterministic agent runs.
            <br />
            No live code execution or deployment.
          </p>
          <Link to="/settings" className="flex items-center gap-1 text-[10px] text-primary">
            Integration settings <ArrowUpRight size={11} />
          </Link>
        </div>
        <div className="profile">
          <div className="profile-avatar">WS</div>
          <div className="profile-copy">
            <div className="text-xs font-medium">Personal workspace</div>
            <div className="mt-1 text-[10px] text-muted-foreground">Browser-isolated · MVP</div>
          </div>
          <Button
            className="mobile-close ml-auto"
            variant="ghost"
            size="icon"
            aria-label="Close navigation"
            onClick={() => setMobile(false)}
          >
            <X />
          </Button>
        </div>
      </aside>
      <main className={`app-main ${collapsed ? "sidebar-collapsed" : ""}`}>
        <header className="app-header">
          <div className="breadcrumb">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle navigation"
              onClick={toggleSidebar}
            >
              <PanelLeft className="text-muted-foreground" />
            </Button>
            <span className="text-muted-foreground">Workspace</span>
            <ChevronRight size={12} className="text-muted-foreground" />
            <span>{title}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="header-environment flex items-center gap-2 text-[10px] text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              Cloud connected
            </span>
            <span className="status-badge tone-violet">
              <FlaskConical size={12} />
              Simulation
            </span>
            <div className="h-5 w-px bg-border" />
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              onClick={() => setNotifications(true)}
            >
              <Bell className="text-muted-foreground" />
            </Button>
          </div>
        </header>
        <div className="app-content">
          {engineError && (
            <div
              role="alert"
              className="mb-5 rounded-md border border-destructive p-3 text-sm text-destructive"
            >
              Simulation connection interrupted. Saved progress is safe.{" "}
              <Button
                variant="link"
                onClick={() => {
                  setEngineError(false);
                  void queryClient.invalidateQueries({ queryKey: dashboardQuery.queryKey });
                }}
              >
                Reconnect
              </Button>
            </div>
          )}
          {children}
          <footer className="footer-note">
            <span className="flex items-center gap-2">
              <ShieldCheck size={12} />
              Simulation only. Your projects and progress are saved.
            </span>
            <span className="font-mono">
              AutoDev AI <span className="text-primary">/</span> v0.1
            </span>
          </footer>
        </div>
      </main>
      <Dialog open={notifications} onOpenChange={setNotifications}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Workspace notifications</DialogTitle>
            <DialogDescription>Latest saved simulation events.</DialogDescription>
          </DialogHeader>
          {data.logs.length ? (
            data.logs.slice(0, 5).map((l) => (
              <div key={l.id} className="border-t border-border py-3">
                <div className="flex justify-between gap-3">
                  <span className="text-sm">{l.event}</span>
                  <Status value={l.severity} />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">{l.details}</p>
              </div>
            ))
          ) : (
            <p className="py-6 text-sm text-muted-foreground">No notifications yet.</p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
