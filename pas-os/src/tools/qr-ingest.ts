/**
 * qr-ingest — parse partner ticket QR → prefilled zero-party + SKU (_Tools.md §3)
 *
 * Demo format:
 * pasos://concert/{eventId}?lat={lat}&lon={lon}&start={ISO}&end={ISO}&sku={sku}
 */

export type WeatherSensitivity = "stage_rain" | "tent_wind" | "uv_skin";

export interface TicketQrPayload {
  eventId: string;
  venueLat: number;
  venueLon: number;
  windowStart: string;
  windowEnd: string;
  sku: string;
  source: "ticket_qr";
}

export interface ZeroPartyDraft extends TicketQrPayload {
  sensitivity?: WeatherSensitivity;
  backupIndoorPlan?: boolean;
  drinkPreference?: string;
  alertChannel?: "push" | "sms" | "email";
}

const SCHEME = "pasos://";

export function parseConcertTicketQr(qrPayload: string): TicketQrPayload {
  let url: URL;
  try {
    url = new URL(qrPayload.trim());
  } catch {
    throw new Error("INVALID_QR: not a URL");
  }

  if (url.protocol !== "pasos:") {
    throw new Error("INVALID_QR: expected pasos:// scheme");
  }

  let eventId: string | null = null;
  if (url.hostname === "concert" && url.pathname.length > 1) {
    eventId = url.pathname.replace(/^\//, "").split("/")[0];
  } else {
    const pathMatch = /^\/concert\/([^/]+)\/?$/.exec(url.pathname);
    eventId = pathMatch?.[1] ?? null;
  }
  if (!eventId) {
    throw new Error("INVALID_QR: expected pasos://concert/{eventId}");
  }

  const lat = Number(url.searchParams.get("lat"));
  const lon = Number(url.searchParams.get("lon"));
  const windowStart = url.searchParams.get("start") ?? "";
  const windowEnd = url.searchParams.get("end") ?? "";
  const sku = url.searchParams.get("sku") ?? "weather-event-concert-v1";

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    throw new Error("INVALID_QR: lat/lon required");
  }
  if (!windowStart || !windowEnd) {
    throw new Error("INVALID_QR: start/end ISO timestamps required");
  }

  return {
    eventId: decodeURIComponent(eventId),
    venueLat: lat,
    venueLon: lon,
    windowStart,
    windowEnd,
    sku,
    source: "ticket_qr",
  };
}

export function buildDemoTicketQr(params: {
  eventId: string;
  venueLat: number;
  venueLon: number;
  windowStart: string;
  windowEnd: string;
  sku?: string;
}): string {
  const u = new URL(`${SCHEME}concert/${encodeURIComponent(params.eventId)}`);
  u.searchParams.set("lat", String(params.venueLat));
  u.searchParams.set("lon", String(params.venueLon));
  u.searchParams.set("start", params.windowStart);
  u.searchParams.set("end", params.windowEnd);
  u.searchParams.set("sku", params.sku ?? "weather-event-concert-v1");
  return u.toString();
}

export function mergeZeroParty(
  ticket: TicketQrPayload,
  declarations: Partial<ZeroPartyDraft>,
): ZeroPartyDraft {
  return {
    ...ticket,
    ...declarations,
  };
}