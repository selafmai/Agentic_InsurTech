import { Router } from "express";
import { buildDemoTicketQr } from "../tools/qr-ingest.js";
import { runConcertQrFlow } from "../demos/concert-weather/concert-qr-flow.js";
import { defaultTraceStore } from "../tools/trace-store.js";

export const demoRouter = Router();

demoRouter.post("/concert/qr-flow", (req, res) => {
  const body = req.body as {
    ticketQr?: string;
    precipMm1h?: number;
    forecastRainProb?: number;
    consentScopes?: string[];
  };

  const ticketQr =
    body.ticketQr ??
    buildDemoTicketQr({
      eventId: "summer-sounds-2026",
      venueLat: 46.0569,
      venueLon: 14.5058,
      windowStart: "2026-07-15T18:00:00.000Z",
      windowEnd: "2026-07-15T23:00:00.000Z",
    });

  try {
    const result = runConcertQrFlow({
      ticketQr,
      declarations: {},
      consentScopes: body.consentScopes ?? [
        "location_event",
        "zero_party",
        "payout:voucher",
      ],
      forecastRainProb: body.forecastRainProb ?? 0.72,
      oracle: {
        precipMm1h: body.precipMm1h ?? 5.2,
        windGustKmh: 22,
        uvIndex: 4,
        capturedAt: new Date().toISOString(),
        staleAfterSeconds: 300,
      },
      geofence: {
        insideVenueGeofence: true,
        withinEventWindow: true,
      },
    });

    const traceId = result.traceId;
    defaultTraceStore.append({
      traceId,
      name: "concert.qr-flow",
      startTimeUnixNano: String(Date.now() * 1_000_000),
      attributes: {
        policyId: result.policyId,
        phase: result.phase,
        agentId: "product-weather-event",
      },
    });
    for (const code of result.decisionRecord.reasonCodes) {
      defaultTraceStore.append({
        traceId,
        name: "agent.decision",
        startTimeUnixNano: String(Date.now() * 1_000_000),
        attributes: {
          reasonCode: code,
          policyId: result.policyId,
        },
      });
    }

    res.setHeader("x-trace-id", traceId);
    res.status(200).json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "demo_failed";
    res.status(400).json({ error: message });
  }
});