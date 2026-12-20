# VeriForge Audit — public documentation mirror

The GitHub Pages route `/audit/` is intentionally a small, static documentation page. It describes the project and points visitors to the production documentation and service-discovery resources hosted by the SyntraVariga Revenue Router.

- **Static documentation page:** https://ahawissenschaft.github.io/audit/
- **Production project documentation:** https://syntravariga-revenue-router.fly.dev/audit
- **Free browser app:** https://syntravariga-revenue-router.fly.dev/app/
- **Synthetic sample report:** https://syntravariga-revenue-router.fly.dev/audit/sample
- **x402 developer documentation:** https://syntravariga-revenue-router.fly.dev/x402-docs
- **x402 discovery manifest:** https://syntravariga-revenue-router.fly.dev/.well-known/x402
- **OpenAPI specification:** https://syntravariga-revenue-router.fly.dev/openapi.json

## Open Agentic Web discovery

The public manifests are:

- `agent-manifest.json`
- `veriforge_audit.network.json`
- `bridge/agent-manifest.json`
- `bridge/action-bridge.html`

The network exposes exactly one action:

| Action | Effect | Scope | Purpose |
|---|---|---|---|
| `get_audit_documentation` | `read` | Local + Bridge (`*`) | Returns the public project description and the published documentation/discovery URLs. |

The same action contract and response schema are mirrored in the site manifest, bridge manifest, and network metadata. Both local and bridge registrations import the same implementation from `documentation-data.js`.

The action is deliberately limited. It returns no prices, package catalogue, package recommendations, booking references, payment instructions, account data, order status, or paid-API results. It does not call any Revenue Router endpoint; links are references, not uptime checks.

The bridge page loads `runtime/action-bridge.js`, which reads `bridge/agent-manifest.json` and registers the action from `bridge/bridge-actions.js`. It must remain frameable so partner agents can invoke the read-only action.

## Local verification

With Node.js 22 or newer:

```sh
node --test "audit/tests/*.test.mjs"
```

The test suite checks the manifest/contract synchronisation, executes the local and bridge action implementations and validates their complete JSON payloads, resolves relative static/dynamic imports, and rejects legacy `onrender.com` references anywhere in the audit bundle.

A browser-level check is also required before release: load `/audit/` and `bridge/action-bridge.html`, capture `console.error` and `pageerror`, and invoke every registered action. After deployment, repeat the same checks against the live GitHub Pages URLs and run the cross-origin and Rayo checks. A successful HTTP status alone is not an execution result.
