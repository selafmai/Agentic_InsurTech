import { Router } from "express";

export * from "./types.js";
export * from "./trace.js";
export * from "./runtime.js";
export * from "./agents/index.js";

export const orchestratorRouter = Router();

orchestratorRouter.get("/status", (_req, res) => {
  res.json({ module: "orchestrator", ready: true, agents: "runtime" });
});

export function createSupervisorStub(): { route: string } {
  return { route: "supervisor" };
}