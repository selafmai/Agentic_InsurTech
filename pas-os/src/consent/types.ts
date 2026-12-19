/** Granular scopes per _Skills.md; IoT device classes use `iot_optional:<class>`. */
export type ConsentScope =
  | "zero_party"
  | "location_event"
  | "location_trip_window"
  | "inheritance_sensitive"
  | "metaverse_session"
  | `iot_optional:${IotDeviceClass}`;

export type IotDeviceClass =
  | "venue_station"
  | "wearable"
  | "commute_motion"
  | "vault_signal";

export const IOT_VENUE_STATION_SCOPE = "iot_optional:venue_station" as const satisfies ConsentScope;

export interface ConsentGrant {
  policyId: string;
  scopes: ConsentScope[];
  grantedAt: string;
  revokedAt?: string;
}