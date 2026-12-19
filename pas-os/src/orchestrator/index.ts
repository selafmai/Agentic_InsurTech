import { Router } from "express";

export const orchestratorRouter = Router();

orchestratorRouter.get("/status", (_req, res) => {
  res.json({ module: "orchestrator", ready: false, note: "Phase 0 stub" });
});

export function createSupervisorStub(): { route: string } {
  return { route: "supervisor-stub" };
}