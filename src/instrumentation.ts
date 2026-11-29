// Server error hook (Next.js instrumentation). Logs the route and error kind only:
// no request body, no headers, no IP, no message text (which could echo user input).
import type { Instrumentation } from "next";

export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  const digest = typeof err === "object" && err !== null && "digest" in err ? String((err as { digest: unknown }).digest).slice(0, 40) : undefined;
  const name = err instanceof Error ? err.name : "unknown";
  const path = request.path.split("?")[0].slice(0, 80);
  console.error(JSON.stringify({ t: new Date().toISOString(), level: "error", event: "request.error", path, method: request.method, name, digest, kind: context.routeType }));
};
