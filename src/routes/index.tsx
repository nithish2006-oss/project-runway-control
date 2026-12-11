import { createFileRoute } from "@tanstack/react-router";
import { dashboardQuery, pageHead } from "@/lib/autodev/query";
import { Overview } from "@/components/autodev/overview";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Overview",
      "Your AutoDev AI mission control: projects, specialist agents, saved activity, and simulated engineering pipelines.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(dashboardQuery),
  component: Overview,
});
