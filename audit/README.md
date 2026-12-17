# VeriForge Audit — Open Agentic Website (`ahawissenschaft.github.io/audit/`)

VeriForge Audit provides deterministic local code security & AI-debt rescue audits (`QUICK` €249 / 270 USDC, `AGENCY` €490 / 530 USDC) alongside 19 pay-per-call x402 API endpoints on Base Mainnet USDC (`https://syntravariga-revenue-router.fly.dev`).

## Open Agentic Web Discovery & Network

- **Published Agent Manifest:** `https://ahawissenschaft.github.io/audit/agent-manifest.json`
- **Network Definition:** `https://ahawissenschaft.github.io/audit/veriforge_audit.network.json`
- **Network Name / Tool URL (for partner agent sites):** `https://ahawissenschaft.github.io/audit/veriforge_audit`
- **Discovery Files:** `.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json`, `agent-mcp.json`

### Exposed Actions

| Action | Effect | Scope | Description |
|---|---|---|---|
| `get_audit_catalog` | `read` | Local + Bridge (`*`) | Returns fixed-price packages, deliverables, workflow steps, x402 info, and current draft version. |
| `recommend_audit_package` | `read` | Local + Bridge (`*`) | Deterministically recommends Free browser scanner, `QUICK`, `AGENCY`, or multi-pack based on repo & file counts. |
| `prepare_booking_reference` | `write` | Local only | Fills the undoable booking-reference draft (`VF-<PKG>-<HANDLE>`) on the page; performs no external checkout. |

Partner agent sites calling `https://ahawissenschaft.github.io/audit/veriforge_audit` receive only the public read actions shared via `bridge/bridge-actions.js` and run them inside the visitor's browser using the visitor's key/model.

## Privacy Notice

- The **offline code scanner** (`../veriforge/`) processes files locally in the browser (`0 KB` file upload).
- When using the **optional Open Agentic Web chat assistant**, visitor messages and the public page state/pricing read by the assistant are sent to the LLM provider configured by the visitor in **AI model settings**. To clear a saved key after trying your own key, click **Delete setup** under Advanced settings and close the browser tab.

## Local Verification (Node.js 22+)

```sh
node --test "audit/tests/*.test.mjs"
```
