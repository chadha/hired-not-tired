import { QueryClient } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { MotionConfig } from "framer-motion";
import { act } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { Route as IndexRoute } from "@/routes/index";
import { Route as DiscoverRoute } from "@/routes/discover";
import { Route as PricingRoute } from "@/routes/pricing";
import { Route as PrivacyRoute } from "@/routes/privacy";
import { Route as CoachRoute } from "@/routes/coach";

function buildBodyOnlyRouteTree() {
  const root = createRootRouteWithContext<{ queryClient: QueryClient }>()({
    component: () => (
      <MotionConfig reducedMotion="user">
        <Outlet />
      </MotionConfig>
    ),
  });
  const index = createRoute({
    getParentRoute: () => root,
    path: "/",
    component: IndexRoute.options.component,
  });
  const discover = createRoute({
    getParentRoute: () => root,
    path: "/discover",
    validateSearch: DiscoverRoute.options.validateSearch,
    component: DiscoverRoute.options.component,
  });
  const pricing = createRoute({
    getParentRoute: () => root,
    path: "/pricing",
    component: PricingRoute.options.component,
  });
  const privacy = createRoute({
    getParentRoute: () => root,
    path: "/privacy",
    component: PrivacyRoute.options.component,
  });
  const coach = createRoute({
    getParentRoute: () => root,
    path: "/coach",
    component: CoachRoute.options.component,
  });
  return root.addChildren([index, discover, pricing, privacy, coach]);
}

async function checkBodyHydration(path: string, prefersReducedMotion = false) {
  const originalMatchMedia = window.matchMedia;
  const errors: string[] = [];
  const spy = vi.spyOn(console, "error").mockImplementation((...args) => {
    errors.push(args.map((a) => String(a)).join(" "));
  });

  try {
    (globalThis as Record<string, unknown>)["IS_REACT_ACT_ENVIRONMENT"] = true;
    HTMLElement.prototype.scrollIntoView = vi.fn();
    // Simulate SSR (no matchMedia)
    // @ts-expect-error simulating SSR environment
    window.matchMedia = undefined;
    const tree = buildBodyOnlyRouteTree();
    const ssrRouter = createRouter({
      routeTree: tree,
      history: createMemoryHistory({ initialEntries: [path] }),
      context: { queryClient: new QueryClient() },
    });
    await ssrRouter.load();
    const html = renderToString(<RouterProvider router={ssrRouter} />);

    // Now simulate Client with matchMedia
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: prefersReducedMotion && query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const container = document.createElement("div");
    document.body.appendChild(container);
    container.innerHTML = html;

    const clientRouter = createRouter({
      routeTree: tree,
      history: createMemoryHistory({ initialEntries: [path] }),
      context: { queryClient: new QueryClient() },
    });
    await clientRouter.load();

    let root: ReturnType<typeof hydrateRoot> | null = null;
    await act(async () => {
      root = hydrateRoot(container, <RouterProvider router={clientRouter} />);
    });
    await act(async () => {
      root?.unmount();
    });
    container.remove();

    return errors;
  } finally {
    spy.mockRestore();
    window.matchMedia = originalMatchMedia;
  }
}

const HYDRATION_PATHS = [
  "/",
  "/discover",
  "/discover?view=dna",
  "/discover?view=opportunities",
  "/discover?view=direction",
  "/pricing",
  "/privacy",
  "/coach",
];

describe("SSR body hydration parity", () => {
  it.each(HYDRATION_PATHS)(
    "hydrates %s without hydration errors (default motion)",
    async (path) => {
      const errors = await checkBodyHydration(path, false);
      expect(errors).toEqual([]);
    },
  );

  it.each(HYDRATION_PATHS)(
    "hydrates %s without hydration errors (prefers-reduced-motion)",
    async (path) => {
      const errors = await checkBodyHydration(path, true);
      expect(errors).toEqual([]);
    },
  );
});
