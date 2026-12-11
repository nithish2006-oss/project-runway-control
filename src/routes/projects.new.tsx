import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ArrowRight, FlaskConical, Code2, Server, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { AppShell, PageTitle } from "@/components/autodev/shared";
import { dashboardQuery, pageHead } from "@/lib/autodev/query";
import { createProject } from "@/lib/autodev/api.functions";
import type { Preferences } from "@/lib/autodev/types";
export const Route = createFileRoute("/projects/new")({
  head: () =>
    pageHead(
      "New project",
      "Submit a project goal and technology preferences to create an AutoDev AI engineering workspace.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(dashboardQuery),
  component: NewProject,
});
function NewProject() {
  const { data } = useSuspenseQuery(dashboardQuery);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [preferences, setPreferences] = useState<Preferences>({
    frontend: "React + TypeScript",
    backend: "TypeScript",
    database: "PostgreSQL",
    scenario: "repair_once",
  });
  const create = useServerFn(createProject);
  const client = useQueryClient();
  const navigate = useNavigate();
  const mutation = useMutation({
    mutationFn: () => create({ data: { name, description, preferences } }),
    onSuccess: async (p) => {
      await client.invalidateQueries({ queryKey: dashboardQuery.queryKey });
      toast.success("Project created and saved");
      await navigate({ to: "/projects/$projectId", params: { projectId: p.id } });
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <AppShell title="New project">
      <PageTitle title="New project" subtitle="What are we building next?" />
      <form
        className="form-layout"
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate();
        }}
      >
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3 rounded-md border border-primary/25 bg-primary/5 p-4">
          <div className="flex items-center gap-3">
            <FlaskConical size={19} className="text-primary" />
            <div>
              <div className="text-xs font-semibold">Student Management System</div>
              <div className="mt-1 text-[11px] text-muted-foreground">
                Registration, student records, marks & analytics
              </div>
            </div>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              setName(data.demo.name);
              setDescription(data.demo.description);
              setPreferences(data.demo.preferences);
            }}
          >
            Use suggested mission
            <ArrowRight />
          </Button>
        </div>
        <section className="form-section">
          <h2 className="mb-5 text-sm font-semibold">Project details</h2>
          <label className="field-label" htmlFor="project-name">
            Project name <span className="text-primary">*</span>
          </label>
          <input
            id="project-name"
            className="field"
            placeholder="Give your project a name"
            required
            minLength={3}
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <label className="field-label mt-6" htmlFor="project-goal">
            Description & goal <span className="text-primary">*</span>
          </label>
          <textarea
            id="project-goal"
            className="field min-h-36 resize-y"
            placeholder="Describe the problem, key features, and the outcome you want…"
            minLength={20}
            maxLength={4000}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="field-help flex justify-between">
            <span>Include your main features and acceptance criteria.</span>
            <span className="font-mono">{description.length}/4000</span>
          </div>
        </section>
        <section className="form-section">
          <h2 className="mb-5 text-sm font-semibold">Technology preferences</h2>
          <div className="select-grid">
            {[
              {
                key: "frontend" as const,
                label: "Frontend",
                icon: Code2,
                options: ["React + TypeScript", "React"],
              },
              {
                key: "backend" as const,
                label: "Backend",
                icon: Server,
                options: ["TypeScript", "None"],
              },
              {
                key: "database" as const,
                label: "Database",
                icon: Database,
                options: ["PostgreSQL", "None"],
              },
            ].map((f) => (
              <div key={f.key}>
                <label className="field-label flex items-center gap-2" htmlFor={f.key}>
                  <f.icon size={14} className="text-muted-foreground" />
                  {f.label}
                </label>
                <select
                  className="field"
                  id={f.key}
                  value={preferences[f.key]}
                  onChange={(e) => setPreferences((p) => ({ ...p, [f.key]: e.target.value }))}
                >
                  {f.options.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
          <p className="field-help">
            Planning preferences only. The simulation does not provision these technologies.
          </p>
        </section>
        <section className="form-section">
          <label className="field-label" htmlFor="scenario">
            Simulation scenario
          </label>
          <select
            id="scenario"
            className="field"
            value={preferences.scenario}
            onChange={(e) =>
              setPreferences((p) => ({ ...p, scenario: e.target.value as Preferences["scenario"] }))
            }
          >
            <option value="repair_once">Recoverable failure — repair, then pass</option>
            <option value="pass">Passing tests — no repair needed</option>
            <option value="always_fail">Persistent failure — demonstrate repair limit</option>
          </select>
          <p className="field-help">
            All agent actions, generated plans, and test results are simulated. No real code
            execution or deployment.
          </p>
        </section>
        {mutation.isError && (
          <p role="alert" className="mb-4 text-xs text-destructive">
            {mutation.error.message}
          </p>
        )}
        <div className="flex justify-end gap-3 border-t border-border pt-6">
          <Button variant="outline" asChild>
            <Link to="/projects">Cancel</Link>
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Creating…" : "Create project"}
            <ArrowRight />
          </Button>
        </div>
      </form>
    </AppShell>
  );
}
