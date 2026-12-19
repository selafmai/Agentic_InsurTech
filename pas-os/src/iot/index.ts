import { Router } from "express";
import {
  ingestVenueStation,
  type VenueStationIngestInput,
} from "./venue-station-ingest.js";

export const iotRouter = Router();

iotRouter.get("/status", (_req, res) => {
  res.json({
    module: "iot-bridge",
    tools: ["iot-venue-station-ingest"],
    requiredConsent: { "iot-venue-station-ingest": "iot_optional:venue_station" },
  });
});

iotRouter.post("/venue-station/ingest", (req, res) => {
  const result = ingestVenueStation(req.body as VenueStationIngestInput);
  if (!result.ok) {
    const status = result.error === "consent" ? 403 : 400;
    res.status(status).json({ toolId: "iot-venue-station-ingest", ...result });
    return;
  }
  res.status(202).json(result);
});