import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Search, ScrollText, Download } from "lucide-react";
import { AppShell, PageTitle, Status, Empty } from "@/components/autodev/shared";
import { dashboardQuery, pageHead } from "@/lib/autodev/query";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/activity")({
  head: () =>
    pageHead(
      "Activity & logs",
      "Explore timestamped AutoDev AI simulated agent activity, severity, handoffs, and recovery events.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(dashboardQuery),
  component: Activity,
});
function Activity() {
  const { data } = useSuspenseQuery(dashboardQuery);
  const [search, setSearch] = useState("");
  const [agent, setAgent] = useState("all");
  const [severity, setSeverity] = useState("all");
  const [project, setProject] = useState("all");
  const logs = data.logs.filter(
    (l) =>
      (agent === "all" || l.agent === agent) &&
      (severity === "all" || l.severity === severity) &&
      (project === "all" || data.runs.find((r) => r.id === l.run_id)?.project_id === project) &&
      `${l.event} ${l.details} ${l.agent}`.toLowerCase().includes(search.toLowerCase()),
  );
  const exportLogs = () => {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(logs, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "autodev-activity.json";
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <AppShell title="Activity & logs">
      <PageTitle
        title="Activity & logs"
        subtitle={`${data.logs.length} recent saved events · all agent actions are simulated`}
      >
        <Button variant="outline" onClick={exportLogs} disabled={!logs.length}>
          <Download />
          Export logs
        </Button>
      </PageTitle>
      <div className="mb-6 flex flex-wrap gap-3">
        <div className="relative min-w-48 flex-1">
          <Search size={15} className="absolute left-3 top-3.5 text-muted-foreground" />
          <input
            className="field pl-10"
            aria-label="Search logs"
            placeholder="Search events…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="field w-auto max-w-full"
          aria-label="Filter by agent"
          value={agent}
          onChange={(e) => setAgent(e.target.value)}
        >
          <option value="all">All agents</option>
          {data.agents.map((a) => (
            <option key={a.id}>{a.name}</option>
          ))}
        </select>
        <select
          className="field w-auto"
          aria-label="Filter by severity"
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
        >
          <option value="all">All severities</option>
          {["info", "success", "warning", "error"].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          className="field w-auto max-w-full"
          aria-label="Filter by project"
          value={project}
          onChange={(e) => setProject(e.target.value)}
        >
          <option value="all">All projects</option>
          {data.projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      <section className="panel">
        {logs.length ? (
          <div className="overflow-x-auto">
            <table className="logs-table">
              <thead>
                <tr>
                  <th>TIME</th>
                  <th>AGENT</th>
                  <th>EVENT / DETAILS</th>
                  <th>SEVERITY</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="log-time">
                      {new Date(l.created_at).toLocaleTimeString()}
                      <div className="mt-2">{new Date(l.created_at).toLocaleDateString()}</div>
                    </td>
                    <td>
                      <span className="whitespace-nowrap text-xs">{l.agent}</span>
                    </td>
                    <td className="min-w-64">
                      <div className="font-medium">{l.event}</div>
                      <div className="mt-2 text-[11px] leading-6 text-muted-foreground">
                        {l.details}
                      </div>
                    </td>
                    <td>
                      <Status value={l.severity} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            title={data.logs.length ? "No matching events" : "No activity yet"}
            text={
              data.logs.length
                ? "Adjust the filters to see more events."
                : "Run a project to create a saved activity log."
            }
          />
        )}
      </section>
    </AppShell>
  );
}
