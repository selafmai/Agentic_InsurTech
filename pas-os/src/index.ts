import { createApp } from "./app.js";
import { shutdownOtel } from "./otel.js";

const port = Number(process.env.PORT ?? 3000);
const app = createApp();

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