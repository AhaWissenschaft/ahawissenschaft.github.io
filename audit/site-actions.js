import { createAuditDocumentationAction } from "./documentation-data.js";

/**
 * Registers the single local read-only action exposed by the static documentation network.
 */
export function registerActions(actions) {
  actions.register(createAuditDocumentationAction({ availability: "local-only" }));
}
