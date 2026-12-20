import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { ActionRegistry } from "../runtime/actions.js";
import { AgentNetwork, validateNetwork } from "../runtime/kernel.js";
import {
  ACTION_CONTRACT,
  createAuditDocumentationAction,
  getAuditDocumentation
} from "../documentation-data.js";
import { registerActions as registerSiteActions } from "../site-actions.js";
import { registerActions as registerBridgeActions } from "../bridge/bridge-actions.js";

const AUDIT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ACTION_SCOPE = {
  base: "https://ahawissenschaft.github.io/audit",
  network: "veriforge_audit"
};

async function readJson(relativePath) {
  return JSON.parse(await readFile(path.join(AUDIT_DIR, relativePath), "utf8"));
}

async function walkFiles(directory) {
  const found = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) found.push(...await walkFiles(fullPath));
    else if (entry.isFile()) found.push(fullPath);
  }
  return found;
}

function relativeModuleSpecifiers(source, filename) {
  const specifiers = [];
  const patterns = [
    /^\s*import\s+(?:[^'"\n]+?\s+from\s+)?["']([^"']+)["']/gm,
    /^\s*export\s+(?:\*|\{[^\n]*\})\s+from\s+["']([^"']+)["']/gm,
    /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g
  ];
  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) {
      if (match[1].startsWith(".")) specifiers.push({ specifier: match[1], offset: match.index });
    }
  }

  // A computed dynamic import cannot be resolved by this static gate and must be
  // reviewed explicitly rather than silently treated as a successful check.
  const literalDynamicOffsets = new Set(
    [...source.matchAll(/\bimport\s*\(\s*["'][^"']+["']\s*\)/g)].map(match => match.index)
  );
  for (const match of source.matchAll(/\bimport\s*\(/g)) {
    if (literalDynamicOffsets.has(match.index)) continue;
    const manifestResolvedActionModule =
      filename.endsWith(path.join("runtime", "action-transport.js"))
        && source.includes("import(sameOriginAsset(scope.base, path))");
    const sandboxBlobModule =
      filename.endsWith(path.join("runtime", "sandbox-worker.js"))
        && source.includes("import(blobUrl)");
    const sandboxImportGuardRegex =
      filename.endsWith(path.join("runtime", "sandbox.js"))
        && source.includes("function assertNoExternalImports(code, url)");
    const thisTestsRegexSource =
      filename.endsWith(path.join("tests", "agentified.test.mjs"))
        && source.includes("function relativeModuleSpecifiers(source, filename)");
    assert.ok(
      manifestResolvedActionModule || sandboxBlobModule || sandboxImportGuardRegex || thisTestsRegexSource,
      `Unreviewed computed dynamic import in ${filename} at offset ${match.index}`
    );
  }
  return specifiers;
}

async function assertRelativeTargetExists(importer, specifier) {
  const clean = specifier.split(/[?#]/, 1)[0];
  const base = path.resolve(path.dirname(importer), clean);
  const candidates = [
    base,
    base + ".js",
    base + ".mjs",
    base + ".json",
    path.join(base, "index.js"),
    path.join(base, "index.mjs")
  ];
  for (const candidate of candidates) {
    try {
      const info = await stat(candidate);
      if (info.isFile()) return;
    } catch {}
  }
  assert.fail(`Missing relative module: ${path.relative(AUDIT_DIR, importer)} -> ${specifier}`);
}

function registryFor(registrar) {
  const registry = new ActionRegistry();
  registrar({
    register: (definition) => registry.register(ACTION_SCOPE, definition)
  });
  return registry;
}

async function runSingleAction(registry) {
  const [entry] = registry.catalog(ACTION_SCOPE);
  assert.ok(entry, "The documentation action was not registered.");
  const plan = registry.prepare({
    kind: "action",
    action: entry.ref,
    arguments: {}
  });
  const receipts = await registry.execute(plan, async () => true, "documentation-action-test");
  assert.equal(receipts.length, 1);
  assert.equal(receipts[0].status, "succeeded");
  return { entry, receipt: receipts[0], payload: receipts[0].result };
}

test("the public manifest, bridge manifest, and network expose one identical action contract", async () => {
  const manifest = await readJson("agent-manifest.json");
  const bridgeManifest = await readJson("bridge/agent-manifest.json");
  const network = await readJson("veriforge_audit.network.json");
  const nsdeploy = await readJson(".well-known/nsdeploy.json");
  const agentMcp = await readJson("agent-mcp.json");
  const nsdeployAgent = await readJson(".well-known/nsdeploy-agent.json");

  assert.deepEqual(nsdeploy, manifest.linking);
  assert.deepEqual(agentMcp, manifest.agent_mcp);
  assert.deepEqual(nsdeployAgent, manifest.agent_mcp);
  assert.deepEqual(manifest.actions.agentTools, [ACTION_CONTRACT.name]);
  assert.deepEqual(manifest.actions.contract, ACTION_CONTRACT);
  assert.deepEqual(bridgeManifest.actions.agentTools, [ACTION_CONTRACT.name]);
  assert.deepEqual(bridgeManifest.actions.contract, ACTION_CONTRACT);
  assert.deepEqual(network.metadata.action_contracts, [ACTION_CONTRACT]);

  const frontMan = network.tools.find(tool => tool.name === "veriforge_audit_assistant");
  assert.ok(frontMan, "Missing front agent.");
  assert.deepEqual(frontMan.tools, [ACTION_CONTRACT.toolName]);

  const toolboxAgents = network.tools.filter(tool => typeof tool.toolbox === "string");
  assert.deepEqual(toolboxAgents.map(tool => tool.toolbox), [ACTION_CONTRACT.toolName]);
  const toolbox = toolboxAgents[0];
  assert.ok(toolbox, "The network does not map its only action to the registered tool.");
  const serializedNetwork = JSON.stringify(network);
  for (const removedAction of ["get_audit_catalog", "recommend_audit_package", "prepare_booking_reference"]) {
    assert.equal(serializedNetwork.includes(removedAction), false, `Stale action remains: ${removedAction}`);
  }
  assert.equal(toolbox.name, ACTION_CONTRACT.toolName);
  assert.equal(toolbox.description, ACTION_CONTRACT.description);
  assert.deepEqual(toolbox.inputSchema, ACTION_CONTRACT.inputSchema);
  assert.deepEqual(toolbox.outputSchema, ACTION_CONTRACT.outputSchema);

  assert.equal(bridgeManifest.actions.module, "./bridge-actions.js");
  await assertRelativeTargetExists(path.join(AUDIT_DIR, "agent-manifest.json"), manifest.actions.module);
  await assertRelativeTargetExists(path.join(AUDIT_DIR, "bridge/agent-manifest.json"), bridgeManifest.actions.module);
  const bridgeHtml = await readFile(path.join(AUDIT_DIR, "bridge/action-bridge.html"), "utf8");
  assert.match(bridgeHtml, /..\/runtime\/action-bridge\.js/);
  assert.match(bridgeHtml, /get_audit_documentation/);
});

test("network definition passes the runtime's structural and front-agent validation", async () => {
  const config = await readJson("veriforge_audit.network.json");
  const network = new AgentNetwork(config, "veriforge_audit");
  const validation = validateNetwork(network);
  assert.deepEqual(validation.errors, [], JSON.stringify(validation.errors));
  assert.ok(network.findFrontMan(), "The network has no resolvable front agent.");
});

test("the local action is genuinely read-only and returns its validated JSON payload", async () => {
  const registry = registryFor(registerSiteActions);
  const entries = registry.catalog(ACTION_SCOPE);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].name, ACTION_CONTRACT.name);
  assert.equal(entries[0].effect, "read");
  assert.equal(entries[0].availability, "local-only");

  const { receipt, payload } = await runSingleAction(registry);
  assert.equal(receipt.action.endsWith("#get_audit_documentation"), true);
  assert.deepEqual(payload, getAuditDocumentation());
  assert.equal(payload.scope.readOnly, true);
  assert.equal(payload.scope.includesPricing, false);
  assert.equal(payload.scope.recommendsPackages, false);
  assert.equal(payload.scope.supportsBookingOrPayment, false);
  assert.equal(payload.scope.callsPaidEndpoints, false);
});

test("the partner bridge exposes exactly the same payload as one read-only action", async () => {
  const registry = registryFor(registerBridgeActions);
  const entries = registry.catalog(ACTION_SCOPE);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].name, ACTION_CONTRACT.name);
  assert.equal(entries[0].effect, "read");
  assert.equal(entries[0].availability, "bridge");

  const { payload } = await runSingleAction(registry);
  assert.deepEqual(payload, getAuditDocumentation());
  assert.deepEqual(
    createAuditDocumentationAction({ availability: "bridge", callerOrigins: ["*"] }).callerOrigins,
    ["*"]
  );
});

test("all documented discovery URLs use the active Fly.io host and no commercial data is returned", () => {
  const payload = getAuditDocumentation();
  assert.equal(payload.sourcePage, "https://ahawissenschaft.github.io/audit/");
  assert.equal(payload.productionDocumentation, "https://syntravariga-revenue-router.fly.dev/audit");
  for (const url of Object.values(payload.discoveryLinks)) {
    const parsed = new URL(url);
    assert.equal(parsed.protocol, "https:");
    assert.equal(parsed.hostname, "syntravariga-revenue-router.fly.dev");
  }
  assert.equal(payload.status.includes("live health check"), true);
  assert.equal(payload.scope.includesPricing, false);
});

test("every relative static and dynamic JavaScript import and HTML module script resolves", async () => {
  const files = await walkFiles(AUDIT_DIR);
  let checkedImports = 0;
  for (const filename of files) {
    const ext = path.extname(filename).toLowerCase();
    if (ext === ".js" || ext === ".mjs") {
      const source = await readFile(filename, "utf8");
      for (const { specifier } of relativeModuleSpecifiers(source, filename)) {
        await assertRelativeTargetExists(filename, specifier);
        checkedImports++;
      }
    } else if (ext === ".html") {
      const source = await readFile(filename, "utf8");
      for (const match of source.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)) {
        if (match[1].startsWith(".")) {
          await assertRelativeTargetExists(filename, match[1]);
          checkedImports++;
        }
      }
    }
  }
  assert.ok(checkedImports > 0, "The import gate did not inspect any modules.");
});

test("no stale Render host remains anywhere in the audit documentation bundle", async () => {
  const files = await walkFiles(AUDIT_DIR);
  const matches = [];
  for (const filename of files) {
    const content = await readFile(filename, "utf8");
    if (/\.onrender\.com/i.test(content)) matches.push(path.relative(AUDIT_DIR, filename));
  }
  assert.deepEqual(matches, []);
});
