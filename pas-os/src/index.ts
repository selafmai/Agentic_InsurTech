import express from "express";
import { initOtel, shutdownOtel } from "./otel.js";
import { orchestratorRouter } from "./orchestrator/index.js";
import { dataCoreRouter } from "./data-core/index.js";
import { xaiRouter } from "./xai/index.js";
import { productsRouter } from "./products/index.js";
import { consentRouter } from "./consent/router.js";
import { iotRouter } from "./iot/index.js";

initOtel();

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "pas-os",
    phase: 9,
    modules: ["orchestrator", "data-core", "consent", "iot", "xai", "products"],
  });
});

app.use("/v1/orchestrator", orchestratorRouter);
app.use("/v1/consent", consentRouter);
app.use("/v1/iot", iotRouter);
app.use("/v1/data-core", dataCoreRouter);
app.use("/v1/xai", xaiRouter);
app.use("/v1/products", productsRouter);

const server = app.listen(port, () => {
  console.log(`pas-os listening on :${port}`);
});

async function shutdown(signal: string) {
  console.log(`shutting down (${signal})`);
  server.close();
  await shutdownOtel();
  process.exit(0);
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));