import { Router } from "express";

export const xaiRouter = Router();

xaiRouter.get("/status", (_req, res) => {
  res.json({ module: "xai", ready: false, note: "Phase 0 stub — cert harness TBD" });
});