import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import axe from "axe-core";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";

const onboardingHtml = readFileSync(
  path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    "..",
    "demos",
    "concert-weather",
    "onboarding",
    "index.html"
  ),
  "utf8"
);

describe("onboarding accessibility (WCAG-oriented)", () => {
  it("has document language and primary landmark structure", () => {
    const dom = new JSDOM(onboardingHtml);
    const doc = dom.window.document;
    expect(doc.documentElement.getAttribute("lang")).toBe("en");
    expect(doc.querySelector("main")).not.toBeNull();
    expect(doc.querySelector("h1")).not.toBeNull();
  });

  it("associates inputs with labels and required state", () => {
    const dom = new JSDOM(onboardingHtml);
    const doc = dom.window.document;
    const eventInput = doc.querySelector("#event-id");
    expect(eventInput?.getAttribute("aria-required")).toBe("true");
    const label = doc.querySelector('label[for="event-id"]');
    expect(label?.textContent).toMatch(/Event ID/i);
    expect(doc.querySelector("#onboarding-form")?.getAttribute("aria-labelledby")).toBe(
      "onboarding-heading"
    );
  });

  it("passes axe critical/serious rules on static onboarding markup", async () => {
    const dom = new JSDOM(onboardingHtml, { runScripts: "dangerously" });
    const { window } = dom;
    dom.window.eval(axe.source);

    const axeApi = (window as Window & { axe?: typeof axe }).axe;
    if (!axeApi) throw new Error("axe not available on jsdom window");
    const results = await axeApi.run(window.document.documentElement, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "best-practice"] },
    });
    const blocking = results.violations.filter((v) =>
      ["critical", "serious"].includes(v.impact ?? "")
    );
    expect(blocking).toEqual([]);
  });
});