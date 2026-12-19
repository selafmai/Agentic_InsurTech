export interface UtmParams {
  campaign: string;
  source?: string;
  medium?: string;
  content?: string;
}

const DEFAULT_SOURCE = "ipid";
const DEFAULT_MEDIUM = "qr";

export function buildCertUtmLink(publicCertUrl: string, params: UtmParams): string {
  const url = new URL(publicCertUrl);
  url.searchParams.set("utm_source", params.source ?? DEFAULT_SOURCE);
  url.searchParams.set("utm_medium", params.medium ?? DEFAULT_MEDIUM);
  url.searchParams.set("utm_campaign", params.campaign);
  if (params.content) {
    url.searchParams.set("utm_content", params.content);
  }
  return url.toString();
}

export function publicCertPath(certId: string): string {
  return `/v1/xai/certs/${encodeURIComponent(certId)}`;
}

export function resolvePublicCertUrl(req: { protocol: string; get: (h: string) => string | undefined }, certId: string): string {
  const host = req.get("host") ?? "localhost";
  const protocol = req.get("x-forwarded-proto") ?? req.protocol;
  return `${protocol}://${host}${publicCertPath(certId)}`;
}