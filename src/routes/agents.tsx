import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Bot } from "lucide-react";
import { AppShell, PageTitle, AgentCard, agentOrder } from "@/components/autodev/shared";
import { dashboardQuery, pageHead } from "@/lib/autodev/query";
export const Route = createFileRoute("/agents")({
  head: () =>
    pageHead(
      "Agents",
      "Meet the eight AutoDev AI specialists with clear inputs, decisions, outputs, and handoff responsibilities.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(dashboardQuery),
  component: Agents,
});
function Agents() {
  const { data } = useSuspenseQuery(dashboardQuery);
  const run = data.runs.find((r) => r.state.status === "running") ?? data.runs[0];
  return (
    <AppShell title="Agents">
      <PageTitle title="Specialist agents" subtitle="Eight disciplines. One coordinated mission.">
        <span className="status-badge tone-violet">
          <Bot size={13} />8 agents · simulated
        </span>
      </PageTitle>
      <div className="agents-grid">
        {agentOrder
          .map((id) => data.agents.find((a) => a.id === id))
          .filter((a) => a !== undefined)
          .map((a) => (
            <AgentCard key={a.id} agent={a} detailed {...(run ? { run } : {})} />
          ))}
      </div>
    </AppShell>
  );
}
