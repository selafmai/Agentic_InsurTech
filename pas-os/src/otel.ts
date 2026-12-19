import { diag, DiagConsoleLogger, DiagLogLevel } from "@opentelemetry/api";
import { NodeSDK } from "@opentelemetry/sdk-node";
import { Resource } from "@opentelemetry/resources";
import {
  ATTR_SERVICE_NAME,
  ATTR_SERVICE_VERSION,
} from "@opentelemetry/semantic-conventions";

let sdk: NodeSDK | undefined;

/**
 * Phase 0 stub: initializes OTel SDK with console diag only.
 * Wire OTLP exporters when collector endpoints are configured.
 */
export function initOtel(): void {
  if (sdk) return;
  if (process.env.VERCEL === "1" || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return;
  }

  try {
    diag.setLogger(new DiagConsoleLogger(), DiagLogLevel.INFO);
  } catch {
    return;
  }

  sdk = new NodeSDK({
    resource: new Resource({
      [ATTR_SERVICE_NAME]: process.env.OTEL_SERVICE_NAME ?? "pas-os",
      [ATTR_SERVICE_VERSION]: process.env.npm_package_version ?? "0.1.0",
    }),
  });

  try {
    sdk.start();
  } catch (err) {
    console.warn("pas-os: OpenTelemetry init skipped", err);
    sdk = undefined;
  }
}

export async function shutdownOtel(): Promise<void> {
  await sdk?.shutdown();
  sdk = undefined;
}