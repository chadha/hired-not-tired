import { Outlet, useLoaderData, useRouterState } from "@tanstack/react-router";

import { MaintenancePage } from "@/components/hnt/maintenance-page";
import { showsPrototype } from "@/lib/maintenance";

/** Root screen: maintenance everywhere, except the discovery prototype on preview hosts. */
export function MaintenanceGate() {
  const { previewHost } = useLoaderData({ from: "__root__" });
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return showsPrototype(previewHost, pathname) ? <Outlet /> : <MaintenancePage />;
}