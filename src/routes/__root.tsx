import type { QueryClient } from "@tanstack/react-query";
import { HeadContent, Scripts, createRootRouteWithContext } from "@tanstack/react-router";
import type { ReactNode } from "react";

import appCss from "../styles.css?url";
import { MaintenancePage } from "@/components/hnt/maintenance-page";
import { MaintenanceGate } from "@/components/hnt/maintenance-gate";
import {
  maintenanceHead,
  markMaintenanceResponse,
  resolvePreviewHost,
  showsPrototype,
} from "@/lib/maintenance";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: async ({ location }) => {
    const previewHost = await resolvePreviewHost();
    if (!showsPrototype(previewHost, location.pathname)) await markMaintenanceResponse();
    return { previewHost };
  },
  head: () => ({
    ...maintenanceHead(),
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.svg?v=20261122", type: "image/svg+xml" },
      { rel: "shortcut icon", href: "/favicon.svg?v=20261122", type: "image/svg+xml" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: MaintenanceGate,
  notFoundComponent: MaintenancePage,
  errorComponent: MaintenancePage,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}