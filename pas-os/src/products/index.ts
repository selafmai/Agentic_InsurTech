import { Router } from "express";

export const productsRouter = Router();

productsRouter.get("/status", (_req, res) => {
  res.json({ module: "products", ready: false, note: "Phase 0 stub" });
});