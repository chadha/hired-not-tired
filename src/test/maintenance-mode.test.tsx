import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { MaintenanceGate } from "@/components/hnt/maintenance-gate";
import { MaintenancePage } from "@/components/hnt/maintenance-page";
import { isPreviewHost, showsPrototype } from "@/lib/maintenance";
import { routeTree } from "@/routeTree.gen";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("temporary maintenance experience", () => {
  it("shows the exact maintenance copy without app controls or requests", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { container } = render(<MaintenancePage />);

    expect(screen.getByText("A LITTLE PIT STOP")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: "We’re tuning the career rocket." }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Hired Not Tired is taking a short breather while we make the next chapter better. No applications were harmed in the making of this pause.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Maintenance mode");
    expect(screen.getByText("Your next move deserves a better launchpad.")).toBeInTheDocument();
    expect(screen.getByText("Back soon. Stay curious.")).toBeInTheDocument();
    expect(screen.getByRole("img")).toHaveAccessibleName(
      "A career rocket getting a playful tune-up",
    );
    expect(container.querySelector("svg")).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each(["/", "/coach", "/pricing", "/privacy", "/onboard", "/this-page-does-not-exist"])(
    "uses only the shared maintenance shell at %s",
    (path) => {
      const fetchMock = vi.fn();
      vi.stubGlobal("fetch", fetchMock);
      const router = createRouter({
        routeTree,
        context: { queryClient: new QueryClient() },
        defaultPreloadStaleTime: 0,
      });
      const matches = router.matchRoutes(path);
      const root = router.routesById[rootRouteId];

      expect(matches[0]?.routeId).toBe(rootRouteId);
      expect(root?.options.component).toBe(MaintenanceGate);
      expect(root?.options.notFoundComponent).toBe(MaintenancePage);
      expect(root?.options.errorComponent).toBe(MaintenancePage);
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it.each([
    "hirednottired.com",
    "www.hirednottired.com",
    "hirednottired.lovable.app",
    "project--032a24dc-93d2-4387-ac46-6d696c5b1fa0.lovable.app",
    "id-preview--032a24dc-93d2-4387-ac46-6d696c5b1fa0.lovable.app.evil.example",
    "example.com",
  ])("keeps the maintenance page on the public host %s, including /discover", (host) => {
    const preview = isPreviewHost(host, { dev: false });
    expect(preview).toBe(false);
    expect(showsPrototype(preview, "/discover")).toBe(false);
  });

  it("never opens the prototype on the public domains, even in a development build", () => {
    expect(isPreviewHost("www.hirednottired.com", { dev: true })).toBe(false);
    expect(isPreviewHost("hirednottired.lovable.app", { dev: true })).toBe(false);
  });

  it.each([
    "id-preview--032a24dc-93d2-4387-ac46-6d696c5b1fa0.lovable.app",
    "id-preview-6--032a24dc-93d2-4387-ac46-6d696c5b1fa0.lovable.app",
    "preview--hirednottired.lovable.app",
    "project--032a24dc-93d2-4387-ac46-6d696c5b1fa0-dev.lovable.app",
  ])("opens only /discover on the preview host %s", (host) => {
    const preview = isPreviewHost(host, { dev: false });
    expect(preview).toBe(true);
    expect(showsPrototype(preview, "/discover")).toBe(true);
    for (const path of ["/", "/coach", "/pricing", "/privacy", "/onboard", "/discovery"]) {
      expect(showsPrototype(preview, path)).toBe(false);
    }
  });
});