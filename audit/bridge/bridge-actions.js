import { BASE_WALLET, PACKAGES, PAYPAL_BASE, X402_OFFERING, recommendationFor } from "../catalog_data.js";
import { trustedHtml } from "../runtime/trusted-types.js";

/**
 * Public read-only actions shared with partner Open Agentic Web sites via the bridge.
 * Contains strictly public catalog pricing, payment links, and quote logic (zero PII).
 */
class BridgeActions {
  static EVERY_SITE = ["*"];
  static PAGE = new URL("../index.html", import.meta.url).href;

  static registerActions(actions) {
    actions.register(BridgeActions.readCatalogAction());
    actions.register(BridgeActions.recommendPackageAction());
  }

  static readCatalogAction() {
    return {
      name: "get_audit_catalog",
      description: "Read the public VeriForge Audit fixed-price packages, x402 API summary, workflow steps, and payment endpoints. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false
      },
      execute: BridgeActions.readCatalog
    };
  }

  static recommendPackageAction() {
    return {
      name: "recommend_audit_package",
      description: "Recommend QUICK, AGENCY, or the free browser scanner from repo count, file count, and EU-CRA/MCP requirements. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        properties: {
          repoCount: { type: "integer", minimum: 1, maximum: 100, description: "Number of repositories." },
          approxFiles: { type: "integer", minimum: 1, maximum: 100000, description: "Approximate file count." },
          needsMcpOrCra: { type: "boolean", description: "Need MCP or EU-CRA Annex I hygiene." },
          preferFreeFirst: { type: "boolean", description: "Prefer free self-check if eligible." }
        },
        required: ["repoCount", "approxFiles"],
        additionalProperties: false
      },
      execute: (args) => recommendationFor(args)
    };
  }

  static async readCatalog() {
    const steps = [];
    if (typeof DOMParser !== "undefined") {
      try {
        const doc = await BridgeActions.readPage(BridgeActions.PAGE);
        for (const id of ["step1-desc", "step2-desc", "step3-desc"]) {
          const text = doc.getElementById(id)?.textContent?.trim();
          if (text) steps.push(text);
        }
      } catch {
        // fallback cleanly below when page facts cannot be parsed
      }
    }
    return {
      packages: structuredClone(PACKAGES),
      x402: structuredClone(X402_OFFERING),
      paymentMethods: {
        paypalBaseUrl: PAYPAL_BASE,
        baseMainnetUsdc: {
          network: "eip155:8453",
          wallet: BASE_WALLET
        }
      },
      links: {
        page: BridgeActions.PAGE,
        freeBrowserScanner: new URL("../veriforge/", BridgeActions.PAGE).href,
        sampleReport: new URL("./sample.html", BridgeActions.PAGE).href
      },
      pageFacts: {
        workflowSteps: steps
      }
    };
  }

  static async readPage(url) {
    if (typeof DOMParser === "undefined") {
      throw new Error("Reading the site's page needs a browser.");
    }
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`The site's page answered ${response.status}.`);
    }
    const page = new DOMParser().parseFromString(trustedHtml(await response.text()), "text/html");
    const base = page.createElement("base");
    base.href = url;
    page.head.prepend(base);
    return page;
  }
}

export const registerActions = BridgeActions.registerActions;
