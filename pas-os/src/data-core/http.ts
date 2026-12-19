import type { IncomingMessage, ServerResponse } from "node:http";
import type { AugmentChannel } from "./types.js";
import { exportAugmentation } from "./augmentation-export.js";

function parseChannel(raw: string | null): AugmentChannel {
  if (raw === "uw" || raw === "fraud" || raw === "sales" || raw === "all") {
    return raw;
  }
  return "all";
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json",
    "content-length": Buffer.byteLength(payload),
  });
  res.end(payload);
}

/**
 * Minimal handler for PRD Phase 7 dashboard feed — mount on API gateway at
 * `/v1/augment/export/:policyId`.
 */
export function createAugmentRouter() {
  return function augmentHandler(
    req: IncomingMessage,
    res: ServerResponse,
  ): void {
    const url = new URL(req.url ?? "/", "http://localhost");
    const match = url.pathname.match(
      /^\/v1\/augment\/export\/([^/]+)\/?$/,
    );
    if (!match) {
      sendJson(res, 404, { error: "not_found" });
      return;
    }
    if (req.method !== "GET") {
      sendJson(res, 405, { error: "method_not_allowed" });
      return;
    }

    const policyId = decodeURIComponent(match[1]!);
    const channel = parseChannel(url.searchParams.get("channel"));

    try {
      sendJson(res, 200, exportAugmentation(policyId, channel));
    } catch (err) {
      const message = err instanceof Error ? err.message : "unknown_error";
      const status = message.includes("not found") ? 404 : 500;
      sendJson(res, status, { error: message });
    }
  };
}