import { createIsomorphicFn } from "@tanstack/react-start";

const maintenanceDescription =
  "Hired Not Tired is taking a short breather while we make the next chapter better. No applications were harmed in the making of this pause.";

export function maintenanceHead() {
  return {
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Maintenance mode — Hired Not Tired" },
      { name: "description", content: maintenanceDescription },
      { name: "robots", content: "noindex, nofollow, noarchive" },
      { property: "og:title", content: "We’re tuning the career rocket." },
      { property: "og:description", content: maintenanceDescription },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "We’re tuning the career rocket." },
      { name: "twitter:description", content: maintenanceDescription },
    ],
  };
}

// This is an isomorphic local function, not a server-function RPC. During SSR it
// marks the document response as temporarily unavailable; in the browser it is a no-op.
export const markMaintenanceResponse = createIsomorphicFn()
  .server(async () => {
    const { setResponseHeader, setResponseStatus } = await import("@tanstack/react-start/server");
    setResponseStatus(503);
    setResponseHeader("Cache-Control", "no-store");
    setResponseHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
  })
  .client(() => undefined);

const PREVIEW_SUFFIXES = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];
const STATIC_PREVIEW_LABEL = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
const LIVE_PREVIEW_LABEL = /^live--[0-9a-f-]{36}(?:-thr[_-][a-z0-9]+)?$/;
const DEV_PROJECT_LABEL = /^project--[0-9a-f-]{36}-dev$/;
const PUBLIC_HOSTS = new Set([
  "hirednottired.com",
  "www.hirednottired.com",
  "hirednottired.lovable.app",
]);

/**
 * True only for Lovable preview hosts (and, in a development build, any non-public host).
 * The published site and custom domains always return false, so they keep the maintenance page.
 * This selects behaviour only; it never authorises a user.
 */
export function isPreviewHost(hostname: string, options: { dev: boolean }): boolean {
  const host = hostname.toLowerCase();
  if (PUBLIC_HOSTS.has(host)) return false;
  if (options.dev) return true;
  if (/(^|\.)lovableproject(-dev)?\.com$/.test(host)) return true;
  const suffix = PREVIEW_SUFFIXES.find((candidate) => host.endsWith(candidate));
  if (!suffix) return false;
  const labels = host.slice(0, -suffix.length).split(".");
  const first = labels[0] ?? "";
  if (labels.length === 1) return STATIC_PREVIEW_LABEL.test(first) || DEV_PROJECT_LABEL.test(first);
  if (labels.length === 2)
    return STATIC_PREVIEW_LABEL.test(first) || LIVE_PREVIEW_LABEL.test(first);
  return false;
}

export const PROTOTYPE_PATH = "/discover";

/** The discovery prototype is the only screen that may replace the maintenance page. */
export function showsPrototype(previewHost: boolean, pathname: string): boolean {
  return previewHost && (pathname === PROTOTYPE_PATH || pathname.startsWith(`${PROTOTYPE_PATH}/`));
}

export const resolvePreviewHost = createIsomorphicFn()
  .server(async () => {
    const { getRequest } = await import("@tanstack/react-start/server");
    return isPreviewHost(new URL(getRequest().url).hostname, { dev: import.meta.env.DEV });
  })
  .client(() => isPreviewHost(window.location.hostname, { dev: import.meta.env.DEV }));