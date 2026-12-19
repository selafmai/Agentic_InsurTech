import { Router } from "express";

/** Regulator export module — stub until suptech branch merge */
export function suptechExportStub(): { enabled: boolean } {
  return { enabled: false };
}

export const suptechRouter = Router();

suptechRouter.get("/status", (_req, res) => {
  res.json({ module: "suptech", ready: false, ...suptechExportStub() });
});