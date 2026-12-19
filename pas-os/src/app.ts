import express from "express";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { errorHandler } from "./lib/errors.js";
import { consentRouter } from "./routes/consent.js";
import { enrichmentRouter } from "./routes/enrichment.js";
import { parametricRouter } from "./routes/parametric.js";
import { preventionRouter } from "./routes/prevention.js";
import { xaiCertsRouter, xaiModulesRouter } from "./routes/xai.js";
import { zeroPartyRouter } from "./routes/zero-party.js";
import { orchestratorRouter } from "./orchestrator/index.js";
import { dataCoreRouter } from "./data-core/index.js";
import { xaiRouter } from "./xai/index.js";
import { productsRouter } from "./products/index.js";
import { suptechRouter } from "./suptech/router-express.js";
import { iotRouter } from "./iot/index.js";
import { demoRouter } from "./routes/demo.js";
import { defaultTraceStore } from "./tools/trace-store.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp(): express.Application {
  const app = express();

  app.use(express.json({ limit: "1mb" }));

  app.use((req, res, next) => {
    const incoming = req.header("x-trace-id");
    const traceId =
      typeof incoming === "string" && incoming.length > 0 ? incoming : randomUUID();
    res.locals.traceId = traceId;
    res.setHeader("x-trace-id", traceId);
    next();
  });

  app.get("/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "pas-os",
      version: "0.1.0-integration-demo",
      modules: [
        "zero-party",
        "consent",
        "enrichment",
        "prevention",
        "parametric",
        "xai",
        "orchestrator",
        "data-core",
        "products",
        "suptech",
        "iot",
      ],
    });
  });

  app.use("/v1/zero-party", zeroPartyRouter);
  app.use("/v1/consent", consentRouter);
  app.use("/v1/enrichment", enrichmentRouter);
  app.use("/v1/prevention", preventionRouter);
  app.use("/v1/parametric", parametricRouter);
  app.use("/v1/xai/modules", xaiModulesRouter);
  app.use("/v1/xai/certs", xaiCertsRouter);
  app.use("/v1/orchestrator", orchestratorRouter);
  app.use("/v1/data-core", dataCoreRouter);
  app.use("/v1/xai", xaiRouter);
  app.use("/v1/products", productsRouter);
  app.use("/v1/suptech", suptechRouter);
  app.use("/v1/iot", iotRouter);
  app.use("/v1/demos", demoRouter);

  app.get("/v1/xai/traces/:traceId", (req, res) => {
    const spans = defaultTraceStore.queryByTraceId(req.params.traceId);
    res.json({
      traceId: req.params.traceId,
      spanCount: spans.length,
      spans,
      decisionRecord:
        spans.length > 0
          ? {
              source: "trace-store",
              reasonCodes: spans
                .map((s) => s.attributes.reasonCode)
                .filter((c): c is string => typeof c === "string"),
            }
          : {
              source: "stub",
              note: "Run concert validation to populate spans, or open a cert by module id.",
              ethicalObservability: {
                stepCoverage: true,
                flowCoverage: true,
                decisionReasonCodes: true,
              },
            },
    });
  });

  const demoStatic = path.join(__dirname, "..", "demo-web", "dist");
  app.use(express.static(demoStatic));
  app.get("/", (_req, res, next) => {
    res.sendFile(path.join(demoStatic, "index.html"), (err) => {
      if (err) next();
    });
  });

  app.use(errorHandler);

  return app;
}