import { createAuditDocumentationAction } from "../documentation-data.js";

/**
 * Registers the single public read-only documentation action shared with partner agents.
 * No catalog, pricing, recommendation, booking, payment, account, or paid-API operation is exposed.
 */
export function registerActions(actions) {
  actions.register(createAuditDocumentationAction({
    availability: "bridge",
    callerOrigins: ["*"]
  }));
}
