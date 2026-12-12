import { createFileRoute } from "@tanstack/react-router";

import {
  DISCOVERY_VIEWS,
  DiscoveryWorkspace,
  type DiscoveryView,
} from "@/components/hnt/discovery/workspace";

const isView = (value: unknown): value is DiscoveryView =>
  typeof value === "string" && (DISCOVERY_VIEWS as readonly string[]).includes(value);

// Preview-only prototype: the root maintenance gate decides whether this route renders at all.
export const Route = createFileRoute("/discover")({
  validateSearch: (search: Record<string, unknown>): { view?: DiscoveryView } => {
    const view = search["view"];
    return isView(view) ? { view } : {};
  },
  head: () => ({
    meta: [
      { title: "Career discovery prototype — Hired Not Tired" },
      {
        name: "description",
        content:
          "Preview-only prototype of Professional DNA and Opportunity X-Ray, using fictional sample data.",
      },
      { property: "og:title", content: "Career discovery prototype — Hired Not Tired" },
      {
        property: "og:description",
        content:
          "Preview-only prototype of Professional DNA and Opportunity X-Ray, using fictional sample data.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow, noarchive" },
    ],
  }),
  component: DiscoverPage,
});

function DiscoverPage() {
  const { view } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <DiscoveryWorkspace
      view={view ?? "assistant"}
      onViewChange={(next) => {
        void navigate({ to: ".", search: next === "assistant" ? {} : { view: next } });
        window.scrollTo({ top: 0 });
      }}
    />
  );
}