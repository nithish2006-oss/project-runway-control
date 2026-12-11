import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Plus, Search, ArrowUpRight, FlaskConical, FolderKanban } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AppShell, PageTitle, Status, Empty, Progress } from "@/components/autodev/shared";
import { dashboardQuery, pageHead } from "@/lib/autodev/query";
import { loadDemo } from "@/lib/autodev/api.functions";
export const Route = createFileRoute("/projects/")({
  head: () =>
    pageHead("Projects", "Create and manage persisted software project workspaces in AutoDev AI."),
  loader: ({ context }) => context.queryClient.ensureQueryData(dashboardQuery),
  component: Projects,
});
function Projects() {
  const { data } = useSuspenseQuery(dashboardQuery);
  const [search, setSearch] = useState("");
  const client = useQueryClient();
  const load = useServerFn(loadDemo);
  const navigate = useNavigate();
  const demo = useMutation({
    mutationFn: () => load(),
    onSuccess: async (p) => {
      await client.invalidateQueries({ queryKey: dashboardQuery.queryKey });
      toast.success("Demo project loaded");
      await navigate({ to: "/projects/$projectId", params: { projectId: p.id } });
    },
    onError: (e) => toast.error(e.message),
  });
  const projects = data.projects.filter((p) =>
    (p.name + " " + p.description).toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <AppShell title="Projects">
      <PageTitle
        title="Projects"
        subtitle={`${data.projects.length} project${data.projects.length === 1 ? "" : "s"} in your workspace`}
      >
        <Button variant="outline" disabled={demo.isPending} onClick={() => demo.mutate()}>
          <FlaskConical />
          {demo.isPending ? "Loading…" : "Load demo"}
        </Button>
        <Button asChild>
          <Link to="/projects/new">
            <Plus />
            New project
          </Link>
        </Button>
      </PageTitle>
      <div className="relative mb-6 max-w-sm">
        <Search className="absolute left-3 top-3 text-muted-foreground" size={16} />
        <input
          className="field pl-10"
          aria-label="Search projects"
          placeholder="Search projects…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      {projects.length ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {projects.map((p) => {
            const run = data.runs.find((r) => r.project_id === p.id);
            return (
              <article className="panel p-6" key={p.id}>
                <div className="mb-4 flex justify-between">
                  <div className="agent-icon tone-violet">
                    <FolderKanban size={18} />
                  </div>
                  <Status value={run?.state.status ?? "pending"} />
                </div>
                <Link
                  to="/projects/$projectId"
                  params={{ projectId: p.id }}
                  className="flex items-start justify-between gap-3 text-base font-semibold"
                >
                  {p.name}
                  <ArrowUpRight size={18} />
                </Link>
                <p className="mb-5 mt-3 line-clamp-2 text-xs leading-6 text-muted-foreground">
                  {p.description}
                </p>
                <div className="mb-5 flex flex-wrap gap-2">
                  <span className="tech-tag">{p.preferences.frontend}</span>
                  <span className="tech-tag">{p.preferences.database}</span>
                </div>
                <Progress {...(run ? { run } : {})} />
                <div className="mt-4 text-[10px] text-muted-foreground">
                  Created {new Date(p.created_at).toLocaleDateString()}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="panel">
          <Empty
            title={search ? "No matching projects" : "Your next project starts here"}
            text={
              search
                ? "Try a different search."
                : "Create a project or load the Student Management System demo."
            }
          >
            <Button asChild>
              <Link to="/projects/new">
                <Plus />
                Create project
              </Link>
            </Button>
          </Empty>
        </div>
      )}
    </AppShell>
  );
}
