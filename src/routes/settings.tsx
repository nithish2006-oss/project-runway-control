import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Save, ShieldCheck, Plug, FlaskConical, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { AppShell, PageTitle, Status } from "@/components/autodev/shared";
import { dashboardQuery, pageHead } from "@/lib/autodev/query";
import { saveSettings } from "@/lib/autodev/api.functions";
export const Route = createFileRoute("/settings")({
  head: () =>
    pageHead(
      "Settings",
      "Configure AutoDev AI repair limits, stage timeouts, release approval gates, and safe simulation settings.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(dashboardQuery),
  component: Settings,
});
function Settings() {
  const { data } = useSuspenseQuery(dashboardQuery);
  const [config, setConfig] = useState(data.settings);
  const save = useServerFn(saveSettings);
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => save({ data: config }),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: dashboardQuery.queryKey });
      toast.success("Settings saved. Applies to new runs.");
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <AppShell title="Settings">
      <PageTitle title="Workspace settings" subtitle="Safe defaults. Explicit boundaries.">
        <Button type="submit" form="workspace-settings" disabled={mutation.isPending}>
          <Save />
          {mutation.isPending ? "Saving…" : "Save changes"}
        </Button>
      </PageTitle>
      <form
        id="workspace-settings"
        className="max-w-3xl"
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate();
        }}
      >
        <section className="form-section">
          <h2 className="panel-title">
            <FlaskConical size={17} className="text-primary" />
            Orchestration
          </h2>
          <p className="field-help">
            Changes apply to new runs. Active runs keep their original configuration.
          </p>
          <div className="settings-row">
            <div>
              <label htmlFor="retry-limit" className="text-xs font-semibold">
                Maximum repair attempts
              </label>
              <p className="field-help">
                0–3 attempts. Failed tests block release when the limit is reached.
              </p>
            </div>
            <input
              id="retry-limit"
              className="field w-20 shrink-0"
              type="number"
              min={0}
              max={3}
              step={1}
              value={config.retryLimit}
              onChange={(e) => setConfig((c) => ({ ...c, retryLimit: Number(e.target.value) }))}
            />
          </div>
          <div className="settings-row">
            <div>
              <label htmlFor="stage-timeout" className="text-xs font-semibold">
                Stage timeout
              </label>
              <p className="field-help">5–120 seconds. Timed-out stages need an explicit retry.</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <input
                id="stage-timeout"
                className="field w-20"
                type="number"
                min={5}
                max={120}
                value={config.timeout}
                onChange={(e) => setConfig((c) => ({ ...c, timeout: Number(e.target.value) }))}
              />
              <span className="text-xs text-muted-foreground">sec</span>
            </div>
          </div>
          <div className="settings-row">
            <div>
              <label htmlFor="release-approval" className="text-xs font-semibold">
                Require release approval
              </label>
              <p className="field-help">
                Pause after passing tests, before simulated release verification.
              </p>
            </div>
            <Switch
              id="release-approval"
              checked={config.approvalGate}
              onCheckedChange={(checked) => setConfig((c) => ({ ...c, approvalGate: checked }))}
            />
          </div>
        </section>
        <section className="form-section">
          <h2 className="panel-title">
            <Plug size={17} className="text-primary" />
            Model & provider configuration
          </h2>
          <div className="settings-row">
            <div>
              <div className="text-xs font-semibold">AI model provider</div>
              <p className="field-help">
                No model is configured. Agent output uses deterministic templates.
              </p>
            </div>
            <Status value="pending" label="Not connected" />
          </div>
          <div className="select-grid mt-5">
            <div>
              <label className="field-label" htmlFor="provider">
                Provider
              </label>
              <select id="provider" className="field" disabled>
                <option>None — not connected</option>
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="model">
                Model
              </label>
              <input id="model" className="field" disabled value="Not configured" readOnly />
            </div>
            <div>
              <label className="field-label" htmlFor="credentials">
                Credentials
              </label>
              <input id="credentials" className="field" disabled value="Not connected" readOnly />
            </div>
          </div>
          <div className="settings-row">
            <div>
              <div className="text-xs font-semibold">Code execution environment</div>
              <p className="field-help">No sandbox or code runner configured.</p>
            </div>
            <Status value="pending" label="Not connected" />
          </div>
          <div className="settings-row">
            <div>
              <div className="text-xs font-semibold">Deployment provider</div>
              <p className="field-help">
                No cloud infrastructure or deployment integration configured.
              </p>
            </div>
            <Status value="pending" label="Not connected" />
          </div>
          <div className="settings-row">
            <div>
              <div className="text-xs font-semibold">Workspace persistence</div>
              <p className="field-help">Projects, run progress, logs, settings, and artifacts.</p>
            </div>
            <Status value="passed" label="Cloud connected" />
          </div>
        </section>
        <section className="form-section">
          <h2 className="panel-title">
            <ShieldCheck size={17} className="text-success" />
            Environment safety
          </h2>
          {[
            ["Simulated execution only", "All agent actions are explicitly labeled as simulated."],
            ["Test gate enforced", "Release verification requires passing simulated tests."],
            [
              "No external side effects",
              "No arbitrary code execution, infrastructure provisioning, or real deployment.",
            ],
            [
              "Browser-isolated workspace",
              "A private cookie protects this workspace. Clearing cookies removes access; no account recovery is available.",
            ],
          ].map(([title, body]) => (
            <div className="settings-row" key={title}>
              <div>
                <div className="text-xs font-semibold">{title}</div>
                <p className="field-help">{body}</p>
              </div>
              <LockKeyhole size={15} className="shrink-0 text-muted-foreground" />
            </div>
          ))}
        </section>
        {mutation.isError && (
          <p role="alert" className="text-xs text-destructive">
            {mutation.error.message}
          </p>
        )}
      </form>
    </AppShell>
  );
}
