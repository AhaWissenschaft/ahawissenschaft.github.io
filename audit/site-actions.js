import { App } from "./audit_offer.js";

/**
 * Registers VeriForge Audit page operations with the Open Agentic Web runtime.
 */
class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.readCatalogAction());
    actions.register(SiteActions.recommendPackageAction());
    actions.register(SiteActions.prepareBookingReferenceAction());
  }

  static readCatalogAction() {
    return {
      name: "get_audit_catalog",
      description: "Read the VeriForge Audit fixed-price packages (QUICK €249 / 270 USDC, AGENCY €490 / 530 USDC), x402 pay-per-call API info, payment addresses, workflow steps, unsupported features, and the current booking draft/version in this tab. Call this before answering about prices, deliverables, links, or current selection.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false
      },
      execute: () => App.page.getState()
    };
  }

  static recommendPackageAction() {
    return {
      name: "recommend_audit_package",
      description: "Recommend the best VeriForge Audit option (Free browser scanner, QUICK, AGENCY, or multi-pack) deterministically from repository count, approximate file count, and EU-CRA/MCP requirements without changing page state.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {
          repoCount: {
            type: "integer",
            minimum: 1,
            maximum: 100,
            description: "Number of repositories to audit (1-100)."
          },
          approxFiles: {
            type: "integer",
            minimum: 1,
            maximum: 100000,
            description: "Approximate total source file count across those repositories."
          },
          needsMcpOrCra: {
            type: "boolean",
            description: "True if the visitor needs SQLite FTS5 + MCP setup or EU-CRA Annex I hygiene."
          },
          preferFreeFirst: {
            type: "boolean",
            description: "True if the visitor wants a free self-check option when eligible."
          }
        },
        required: ["repoCount", "approxFiles"],
        additionalProperties: false
      },
      execute: (args) => App.page.recommendPackage(args)
    };
  }

  static prepareBookingReferenceAction() {
    return {
      name: "prepare_booking_reference",
      description: "Fill the undoable booking-reference builder on the page with QUICK or AGENCY and a project slug/GitHub handle. Read get_audit_catalog first for the latest version. Changes only the draft preview on this page; does not pay or submit anything externally.",
      effect: "write",
      inputSchema: {
        type: "object",
        properties: {
          packageCode: {
            type: "string",
            enum: ["QUICK", "AGENCY"],
            description: "Package code: QUICK (€249 / 270 USDC) or AGENCY (€490 / 530 USDC)."
          },
          projectHandle: {
            type: "string",
            minLength: 1,
            maxLength: 32,
            description: "Short project code or GitHub handle from the visitor."
          },
          expectedVersion: {
            type: "integer",
            minimum: 0,
            description: "Current draft version from get_audit_catalog."
          }
        },
        required: ["packageCode", "projectHandle", "expectedVersion"],
        additionalProperties: false
      },
      execute: (args) => App.page.prepareBookingDraft(args)
    };
  }
}

export const registerActions = SiteActions.registerActions;
