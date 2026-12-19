import express from "express";
import { errorHandler } from "./lib/errors.js";
import { consentRouter } from "./routes/consent.js";
import { enrichmentRouter } from "./routes/enrichment.js";
import { parametricRouter } from "./routes/parametric.js";
import { preventionRouter } from "./routes/prevention.js";
import { xaiCertsRouter, xaiModulesRouter } from "./routes/xai.js";
import { zeroPartyRouter } from "./routes/zero-party.js";

export function createApp(): express.Application {
  const app = express();

  app.use(express.json({ limit: "1mb" }));

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "pas-os", version: "0.1.0-stub" });
  });

  app.use("/v1/zero-party", zeroPartyRouter);
  app.use("/v1/consent", consentRouter);
  app.use("/v1/enrichment", enrichmentRouter);
  app.use("/v1/prevention", preventionRouter);
  app.use("/v1/parametric", parametricRouter);
  app.use("/v1/xai/modules", xaiModulesRouter);
  app.use("/v1/xai/certs", xaiCertsRouter);

  app.use(errorHandler);

  return app;
}