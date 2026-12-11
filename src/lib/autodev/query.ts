import { queryOptions } from "@tanstack/react-query";
import { getDashboard } from "./api.functions";
export const dashboardQuery = queryOptions({
  queryKey: ["autodev-workspace"],
  queryFn: () => getDashboard(),
  staleTime: 1500,
});
export const pageHead = (title: string, description: string) => ({
  meta: [
    { title: `${title} · AutoDev AI` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} · AutoDev AI` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ],
});
