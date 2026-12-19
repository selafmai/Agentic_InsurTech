import { Router } from "express";
import { newId, stubJson } from "../lib/stub-response.js";
import { payoutRequestSchema } from "../schemas/parametric.js";

export const parametricRouter = Router();

/** Trigger evaluation status for a policy. */
parametricRouter.get("/triggers/:policyId", (req, res) => {
  stubJson(res, 200, {
    policyId: req.params.policyId,
    productCode: "weather-event",
    armed: true,
    lastEvaluatedAt: new Date().toISOString(),
    activeTriggers: [
      {
        code: "WX_RAIN_MM",
        threshold: ">= 5mm/h",
        oracleSource: "weather-oracle",
        fired: false,
      },
    ],
  });
});

/** Initiate parametric payout after trigger fire (idempotent). */
parametricRouter.post("/payouts", (req, res) => {
  const body = payoutRequestSchema.parse(req.body);
  stubJson(res, 202, {
    payoutId: newId("pay"),
    policyId: body.policyId,
    triggerEventId: body.triggerEventId,
    status: "processing",
    amount: { currency: "EUR", value: "0.00" },
    estimatedSettlementSeconds: 60,
    requestedAt: new Date().toISOString(),
  });
});

/** Payout status. */
parametricRouter.get("/payouts/:payoutId", (req, res) => {
  stubJson(res, 200, {
    id: req.params.payoutId,
    status: "completed",
    settledAt: new Date().toISOString(),
  });
});