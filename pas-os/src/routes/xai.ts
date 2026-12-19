import { Router } from "express";
import { newId, stubJson } from "../lib/stub-response.js";
import {
  xaiModuleRegisterSchema,
  xaiTestRunSchema,
} from "../schemas/xai.js";

export const xaiModulesRouter = Router();
export const xaiCertsRouter = Router();

/** Plug & Play: register an agent module (API key issued in full implementation). */
xaiModulesRouter.post("/", (req, res) => {
  const body = xaiModuleRegisterSchema.parse(req.body);
  const moduleId = newId("xmod");
  stubJson(res, 201, {
    id: moduleId,
    name: body.name,
    version: body.version,
    graphHash: body.graphHash,
    productCodes: body.productCodes,
    status: "registered",
    registeredAt: new Date().toISOString(),
    apiKey: "pas_stub_key_replace_in_prod",
  });
});

/** List registered modules. */
xaiModulesRouter.get("/", (_req, res) => {
  stubJson(res, 200, { items: [] });
});

/** Run XAI synthetic / stress suite for a module. */
xaiModulesRouter.post("/:moduleId/tests", (req, res) => {
  const body = xaiTestRunSchema.parse(req.body);
  const runId = newId("xrun");
  stubJson(res, 202, {
    runId,
    moduleId: req.params.moduleId,
    suite: body.suite,
    status: "passed",
    reportUrl: `/v1/xai/modules/${req.params.moduleId}/tests/${runId}`,
    completedAt: new Date().toISOString(),
  });
});

/** Fetch cert metadata for a module after tests pass. */
xaiModulesRouter.get("/:moduleId/cert", (req, res) => {
  const certId = newId("xcert");
  const publicUrl = `/v1/xai/certs/${certId}`;
  stubJson(res, 200, {
    id: certId,
    moduleId: req.params.moduleId,
    moduleName: "stub-module",
    moduleVersion: "0.0.0",
    graphHash: "00000000",
    testSuite: "synthetic",
    passedAt: new Date().toISOString(),
    publicUrl,
    utm: { source: "ipid", medium: "qr", campaign: "pas_os" },
  });
});

/** Public certificate page (IPID QR / UTM target). */
xaiCertsRouter.get("/:certId", (req, res) => {
  stubJson(res, 200, {
    id: req.params.certId,
    moduleId: "xmod_stub",
    moduleName: "product-weather-event",
    moduleVersion: "0.1.0",
    graphHash: "deadbeef",
    testSuite: "stress",
    passedAt: new Date().toISOString(),
    ethicalObservability: {
      stepCoverage: true,
      flowCoverage: true,
      decisionReasonCodes: true,
    },
    publicUrl: `/v1/xai/certs/${req.params.certId}`,
    utm: { source: "ipid", medium: "qr" },
  });
});