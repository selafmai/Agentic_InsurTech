import type { PublicCert } from "./types.js";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function renderCertHtml(cert: PublicCert): string {
  const rows = cert.stressReport.results
    .map(
      (r) =>
        `<tr><td>${escapeHtml(r.id)}</td><td>${r.passed ? "PASS" : "FAIL"}</td><td>${escapeHtml(r.detail)}</td></tr>`,
    )
    .join("");

  const traceJson = escapeHtml(JSON.stringify(cert.redactedTraceSample, null, 2));

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>PAS_os XAI Certificate — ${escapeHtml(cert.moduleId)}</title>
  <style>
    :root { color-scheme: light dark; }
    body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 1.5rem; max-width: 52rem; }
    h1 { font-size: 1.5rem; }
    .meta { margin: 1rem 0; }
    .meta dt { font-weight: 600; }
    .meta dd { margin: 0 0 0.5rem 0; }
    table { width: 100%; border-collapse: collapse; margin: 1rem 0; }
    th, td { border: 1px solid CanvasText; padding: 0.5rem; text-align: left; }
    th { background: Canvas; }
    pre { overflow-x: auto; padding: 0.75rem; border: 1px solid CanvasText; }
    .badge { font-weight: 700; }
    a:focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }
  </style>
</head>
<body>
  <main>
    <h1>XAI agent certification</h1>
    <p>Public read-only attestation for ICaSS agent module <strong>${escapeHtml(cert.moduleId)}</strong> (product <code>${escapeHtml(cert.productSlug)}</code>).</p>
    <dl class="meta">
      <dt>Certificate ID</dt><dd>${escapeHtml(cert.certId)}</dd>
      <dt>Module version</dt><dd>${escapeHtml(cert.version)}</dd>
      <dt>Agent graph hash</dt><dd><code>${escapeHtml(cert.agentGraphHash)}</code></dd>
      <dt>Stress test completed</dt><dd><time datetime="${escapeHtml(cert.stressReport.runAt)}">${escapeHtml(cert.stressReport.runAt)}</time></dd>
      <dt>Valid until</dt><dd><time datetime="${escapeHtml(cert.expiresAt)}">${escapeHtml(cert.expiresAt)}</time></dd>
      <dt>Pass rate</dt><dd class="badge">${Math.round(cert.stressReport.passRate * 100)}%</dd>
      ${cert.signature ? `<dt>Attestation signature</dt><dd><code>${escapeHtml(cert.signature.slice(0, 16))}…</code></dd>` : ""}
    </dl>
    <h2>Stress suite results</h2>
    <table>
      <thead><tr><th scope="col">Vector</th><th scope="col">Result</th><th scope="col">Detail</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <h2>Redacted trace sample</h2>
    <pre>${traceJson}</pre>
    <p>IPID QR target (UTM): <a href="${escapeHtml(cert.ipidUtmUrl)}">${escapeHtml(cert.ipidUtmUrl)}</a></p>
  </main>
</body>
</html>`;
}

export function renderCertJson(cert: PublicCert): Record<string, unknown> {
  return {
    certId: cert.certId,
    moduleId: cert.moduleId,
    version: cert.version,
    productSlug: cert.productSlug,
    agentGraphHash: cert.agentGraphHash,
    issuedAt: cert.issuedAt,
    expiresAt: cert.expiresAt,
    stressReport: cert.stressReport,
    signature: cert.signature,
    ipidUtmUrl: cert.ipidUtmUrl,
    redactedTraceSample: cert.redactedTraceSample,
  };
}