import { Router } from "express";

export const dataCoreRouter = Router();

dataCoreRouter.get("/status", (_req, res) => {
  res.json({ module: "data-core", ready: false, note: "Phase 0 stub" });
});