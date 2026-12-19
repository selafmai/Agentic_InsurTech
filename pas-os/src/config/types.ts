export interface GlobalConfig {
  version: string;
  prevention: {
    information_value: { min_score_to_nudge: number };
    nudge: { cooldown_minutes: number };
  };
  oracle: { stale_after_seconds: number };
  settlement: { max_latency_seconds: number };
  xai: { cert: { ttl_days: number }; min_pass_rate: number };
  consent: { location_trip_window: { max_hours: number } };
  gamification?: {
    renewal_discount_caps: Record<
      string,
      { metric: string; cap_percent?: number; reward?: string }
    >;
  };
  ipid?: {
    qr: { utm_campaign: string };
    cert: { public_base_url: string };
  };
}

export interface ParametricTrigger {
  id: string;
  condition: string;
  payout: string;
  default_n_minutes?: { peak: number; off_peak: number };
  marketing_note?: string;
}

export interface NudgeRule {
  id: string;
  when: string;
  action: string;
}

export interface ProductConfig {
  version: string;
  product_id: string;
  parametric_triggers: ParametricTrigger[];
  zero_party_schema: Record<string, unknown>;
  nudge_rules?: NudgeRule[];
  fraud?: Record<string, unknown>;
  prevention_checklist_phases?: string[];
  xai_stress_vectors: string[];
}

export interface StressSuitesConfig {
  version: string;
  min_pass_rate_ref: string;
  suites: Record<
    string,
    { product_config: string; vectors: string[] }
  >;
}

export interface PasOsConfigBundle {
  global: GlobalConfig;
  products: Map<string, ProductConfig>;
  stressSuites: StressSuitesConfig;
  configRoot: string;
  loadedAt: string;
}