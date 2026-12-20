export const ACTION_DESCRIPTION =
  "Return the current public VeriForge Audit documentation summary and the production Revenue Router discovery links. Read-only; no catalog data, pricing, recommendations, booking, payments, or paid API calls.";

export const ACTION_INPUT_SCHEMA = {
  type: "object",
  properties: {},
  additionalProperties: false
};

export const ACTION_OUTPUT_SCHEMA = {
  type: "object",
  properties: {
    project: { type: "string" },
    description: { type: "string" },
    pageMode: { type: "string" },
    status: { type: "string" },
    sourcePage: { type: "string" },
    productionDocumentation: { type: "string" },
    discoveryLinks: {
      type: "object",
      properties: {
        freeBrowserApp: { type: "string" },
        sampleReport: { type: "string" },
        x402DeveloperDocs: { type: "string" },
        x402DiscoveryManifest: { type: "string" },
        openApiSpecification: { type: "string" }
      },
      required: [
        "freeBrowserApp",
        "sampleReport",
        "x402DeveloperDocs",
        "x402DiscoveryManifest",
        "openApiSpecification"
      ],
      additionalProperties: false
    },
    scope: {
      type: "object",
      properties: {
        readOnly: { type: "boolean" },
        includesPricing: { type: "boolean" },
        recommendsPackages: { type: "boolean" },
        supportsBookingOrPayment: { type: "boolean" },
        callsPaidEndpoints: { type: "boolean" }
      },
      required: [
        "readOnly",
        "includesPricing",
        "recommendsPackages",
        "supportsBookingOrPayment",
        "callsPaidEndpoints"
      ],
      additionalProperties: false
    }
  },
  required: [
    "project",
    "description",
    "pageMode",
    "status",
    "sourcePage",
    "productionDocumentation",
    "discoveryLinks",
    "scope"
  ],
  additionalProperties: false
};

export const ACTION_CONTRACT = {
  name: "get_audit_documentation",
  toolName: "website_get_audit_documentation",
  description: ACTION_DESCRIPTION,
  effect: "read",
  availability: ["local-only", "bridge"],
  inputSchema: ACTION_INPUT_SCHEMA,
  outputSchema: ACTION_OUTPUT_SCHEMA
};

const DOCUMENTATION_PAYLOAD = {
  project: "VeriForge Audit",
  description: "VeriForge erstellt nachvollziehbare Software-Prüfberichte und dokumentiert Fundstellen, Prüfregeln und Ergebnisse.",
  pageMode: "static-documentation-only",
  status: "Documentation and discovery references only; this action does not perform a live health check.",
  sourcePage: "https://ahawissenschaft.github.io/audit/",
  productionDocumentation: "https://syntravariga-revenue-router.fly.dev/audit",
  discoveryLinks: {
    freeBrowserApp: "https://syntravariga-revenue-router.fly.dev/app/",
    sampleReport: "https://syntravariga-revenue-router.fly.dev/audit/sample",
    x402DeveloperDocs: "https://syntravariga-revenue-router.fly.dev/x402-docs",
    x402DiscoveryManifest: "https://syntravariga-revenue-router.fly.dev/.well-known/x402",
    openApiSpecification: "https://syntravariga-revenue-router.fly.dev/openapi.json"
  },
  scope: {
    readOnly: true,
    includesPricing: false,
    recommendsPackages: false,
    supportsBookingOrPayment: false,
    callsPaidEndpoints: false
  }
};

export function getAuditDocumentation() {
  return structuredClone(DOCUMENTATION_PAYLOAD);
}

export function createAuditDocumentationAction({ availability = "local-only", callerOrigins = [] } = {}) {
  return {
    name: ACTION_CONTRACT.name,
    description: ACTION_CONTRACT.description,
    effect: ACTION_CONTRACT.effect,
    availability,
    callerOrigins: [...callerOrigins],
    inputSchema: structuredClone(ACTION_INPUT_SCHEMA),
    outputSchema: structuredClone(ACTION_OUTPUT_SCHEMA),
    timeoutMs: 5000,
    execute: getAuditDocumentation
  };
}
