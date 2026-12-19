import { Router } from "express";
import { exportSupTechBundle } from "./suptech-export.js";
import { listMaterialChanges } from "./material-change-feed.js";

export const suptechRouter = Router();

suptechRouter.get("/status", (_req, res) => {
  res.json({ module: "suptech", ready: true });
});

suptechRouter.get("/export", async (req, res) => {
  const traceId =
    (req.header("x-trace-id") ?? req.header("x-request-id") ?? "suptech-stub") as string;
  const body = await exportSupTechBundle(
    {
      since: typeof req.query.since === "string" ? req.query.since : undefined,
      reportingPeriod:
        typeof req.query.reportingPeriod === "string" ? req.query.reportingPeriod : undefined,
      includeRedactedTraces: req.query.includeRedactedTraces === "true",
    },
    traceId,
  );
  res.json(body);
});

suptechRouter.get("/material-changes", async (req, res) => {
  const body = await listMaterialChanges({
    cursor: typeof req.query.cursor === "string" ? req.query.cursor : undefined,
    limit: req.query.limit ? Number(req.query.limit) : undefined,
  });
  res.json(body);
});