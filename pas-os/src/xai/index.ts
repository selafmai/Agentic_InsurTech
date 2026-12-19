import { createHash } from "node:crypto";
import { Router } from "express";
import { buildCertUtmLink, resolvePublicCertUrl } from "./qr-utm.js";
import { runStressSuite } from "./stress-runner.js";
import { getCert, getModule, registerModuleWithCert } from "./cert-store.js";
import { renderCertHtml, renderCertJson } from "./cert-page.js";

export const xaiRouter = Router();

xaiRouter.get("/status", (_req, res) => {
  res.json({
    module: "xai",
    ready: true,
    capabilities: ["stress-runner", "cert-host", "qr-utm"],
  });
});

xaiRouter.post("/modules", async (req, res) => {
  const moduleId = String(req.body?.moduleId ?? "").trim();
  const version = String(req.body?.version ?? "0.1.0").trim();
  const productSlug = String(req.body?.productSlug ?? "").trim();
  const agentGraphHash =
    String(req.body?.agentGraphHash ?? "").trim() ||
    `sha256:${createHash("sha256").update(`${moduleId}:${version}`).digest("hex")}`;

  if (!moduleId || !productSlug) {
    res.status(400).json({ error: "moduleId and productSlug are required" });
    return;
  }

  const stressReport = await runStressSuite({ moduleId, productSlug });

  if (!stressReport.passed) {
    registerModuleWithCert({
      moduleId,
      version,
      productSlug,
      agentGraphHash,
      publicCertUrl: "",
      ipidUtmUrl: "",
      stressReport,
    });
    res.status(422).json({
      error: "stress_suite_failed",
      message: "Agent module promotion blocked until stress suite passes (PRD §10.2)",
      stressReport,
    });
    return;
  }

  const cert = registerModuleWithCert({
    moduleId,
    version,
    productSlug,
    agentGraphHash,
    publicCertUrl: "",
    ipidUtmUrl: "",
    stressReport,
  });

  if (!cert) {
    res.status(500).json({ error: "cert_issue_failed" });
    return;
  }

  const finalPublicUrl = resolvePublicCertUrl(req, cert.certId);
  const finalUtmUrl = buildCertUtmLink(finalPublicUrl, {
    campaign: productSlug,
    content: moduleId,
  });
  cert.publicCertUrl = finalPublicUrl;
  cert.ipidUtmUrl = finalUtmUrl;

  res.status(201).json({
    moduleId,
    certId: cert.certId,
    publicCertUrl: finalPublicUrl,
    ipidUtmUrl: finalUtmUrl,
    stressReport,
    promoted: true,
  });
});

xaiRouter.get("/modules/:moduleId", (req, res) => {
  const record = getModule(req.params.moduleId);
  if (!record) {
    res.status(404).json({ error: "module_not_found" });
    return;
  }
  res.json(record);
});

xaiRouter.post("/modules/:moduleId/stress", async (req, res) => {
  const record = getModule(req.params.moduleId);
  const productSlug =
    String(req.body?.productSlug ?? "").trim() || record?.productSlug || "weather-event";

  const stressReport = await runStressSuite({
    moduleId: req.params.moduleId,
    productSlug,
  });
  res.json(stressReport);
});

xaiRouter.get("/certs/:certId", (req, res) => {
  const cert = getCert(req.params.certId);
  if (!cert) {
    res.status(404).type("text/html").send("<!DOCTYPE html><html><body><main><h1>Certificate not found</h1></main></body></html>");
    return;
  }

  const wantsJson =
    req.accepts(["json", "html"]) === "json" ||
    String(req.query.format ?? "").toLowerCase() === "json";

  if (wantsJson) {
    res.json(renderCertJson(cert));
    return;
  }

  res.type("html").send(renderCertHtml(cert));
});

export { runStressSuite } from "./stress-runner.js";
export { buildCertUtmLink } from "./qr-utm.js";