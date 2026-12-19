#!/usr/bin/env tsx
import { buildDemoTicketQr } from "../../src/tools/qr-ingest.js";
import { runConcertQrFlow } from "../../src/demos/concert-weather/concert-qr-flow.js";

const windowStart = "2026-07-15T18:00:00.000Z";
const windowEnd = "2026-07-15T23:00:00.000Z";

const ticketQr = buildDemoTicketQr({
  eventId: "summer-sounds-2026",
  venueLat: 46.0569,
  venueLon: 14.5058,
  windowStart,
  windowEnd,
});

const result = runConcertQrFlow({
  ticketQr,
  declarations: {},
  forecastRainProb: 0.72,
  oracle: {
    precipMm1h: 5.2,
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

console.log(JSON.stringify(result, null, 2));