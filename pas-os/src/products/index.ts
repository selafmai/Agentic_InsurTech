import { Router } from "express";

import { productModule as commuteDelay } from "./commute-delay/index.js";
import { productModule as digitalInheritance } from "./digital-inheritance/index.js";
import { productModule as meteorNeo } from "./meteor-neo/index.js";
import { productModule as tourismMetaverse } from "./tourism-metaverse/index.js";
import { productModule as weatherEvent } from "./weather-event/index.js";

export const PRODUCT_MODULES = [
  weatherEvent,
  commuteDelay,
  digitalInheritance,
  tourismMetaverse,
  meteorNeo,
] as const;

export const productsRouter = Router();

productsRouter.get("/status", (_req, res) => {
  res.json({
    module: "products",
    ready: true,
    products: PRODUCT_MODULES.map((p) => p.productId),
  });
});