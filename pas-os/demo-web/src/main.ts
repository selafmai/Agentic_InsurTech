function qs<T extends HTMLElement>(sel: string): T {
  const el = document.querySelector(sel);
  if (!el) throw new Error(`Missing element: ${sel}`);
  return el as T;
}

function setTrace(el: HTMLElement, traceId: string | null) {
  el.textContent = traceId && traceId.length > 0 ? traceId : "—";
}

function formatJson(data: unknown): string {
  return JSON.stringify(data, null, 2);
}

async function apiFetch(
  path: string,
  init?: RequestInit,
): Promise<{ traceId: string | null; body: unknown }> {
  const res = await fetch(path, {
    headers: { accept: "application/json", ...(init?.headers ?? {}) },
    ...init,
  });
  const traceId = res.headers.get("x-trace-id");
  const text = await res.text();
  let body: unknown = text;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    /* keep text */
  }
  if (!res.ok) {
    throw new Error(typeof body === "object" ? formatJson(body) : String(body));
  }
  return { traceId, body };
}

/* Tabs */
const tabs = document.querySelectorAll<HTMLButtonElement>(".tab");
const panels = document.querySelectorAll<HTMLElement>(".panel");

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const id = tab.dataset.panel;
    if (!id) return;
    tabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
    });
    panels.forEach((panel) => {
      const match = panel.id === `panel-${id}`;
      panel.hidden = !match;
      panel.classList.toggle("is-visible", match);
    });
  });
});

/* Concert */
const concertForm = qs<HTMLFormElement>("#concert-form");
const concertOut = qs<HTMLPreElement>("#concert-output");
const concertTrace = qs<HTMLElement>("#concert-trace");

concertForm.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  concertOut.textContent = "Running…";
  const precip = Number(qs<HTMLInputElement>("#precip").value);
  const forecastRainProb = Number(qs<HTMLInputElement>("#rain-prob").value);
  const scopes: string[] = [];
  if (qs<HTMLInputElement>("#consent-location").checked) scopes.push("location_event");
  if (qs<HTMLInputElement>("#consent-zero").checked) scopes.push("zero_party");
  if (qs<HTMLInputElement>("#consent-payout").checked) scopes.push("payout:voucher");

  try {
    const { traceId, body } = await apiFetch("/v1/demos/concert/qr-flow", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ precipMm1h: precip, forecastRainProb, consentScopes: scopes }),
    });
    setTrace(concertTrace, traceId);
  concertOut.textContent = formatJson(body);
    if (traceId) {
      qs<HTMLInputElement>("#trace-input").value = traceId;
    }
  } catch (err) {
    concertOut.textContent = err instanceof Error ? err.message : String(err);
  }
});

/* API explorer */
const apiOut = qs<HTMLPreElement>("#api-output");
const apiTrace = qs<HTMLElement>("#api-trace");

document.querySelectorAll<HTMLButtonElement>("[data-api]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const spec = btn.dataset.api ?? "";
    apiOut.textContent = `Calling ${spec}…`;
    try {
      const [method, ...rest] = spec.split(" ");
      const path = rest.join(" ");
      let init: RequestInit = { method };
      if (method === "POST" && path === "/v1/zero-party") {
        init = {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            policyId: "pol_demo",
            eventId: "summer-sounds-2026",
            venueLat: 46.0569,
            venueLon: 14.5058,
          }),
        };
      } else if (method === "POST" && path === "/v1/consent") {
        init = {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            policyId: "pol_demo",
            scopes: ["location_event", "zero_party"],
          }),
        };
      } else if (method === "POST" && path === "/v1/parametric/payouts") {
        init = {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            policyId: "pol_demo",
            triggerEventId: "WX_RAIN_1H",
          }),
        };
      }
      const { traceId, body } = await apiFetch(path, init);
      setTrace(apiTrace, traceId);
      apiOut.textContent = formatJson(body);
    } catch (err) {
      apiOut.textContent = err instanceof Error ? err.message : String(err);
    }
  });
});

/* XAI */
const xaiForm = qs<HTMLFormElement>("#xai-form");
const xaiOut = qs<HTMLPreElement>("#xai-output");
const certLink = qs<HTMLAnchorElement>("#cert-link");

xaiForm.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const traceId = qs<HTMLInputElement>("#trace-input").value.trim();
  xaiOut.textContent = "Loading…";
  certLink.hidden = true;
  try {
    const { body } = await apiFetch(`/v1/xai/traces/${encodeURIComponent(traceId)}`);
    xaiOut.textContent = formatJson(body);
    certLink.href = `/v1/xai/certs/xcert_demo?format=json`;
    certLink.hidden = false;
  } catch (err) {
    xaiOut.textContent = err instanceof Error ? err.message : String(err);
  }
});