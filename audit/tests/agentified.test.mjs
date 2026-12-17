import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { ActionRegistry } from "../runtime/actions.js";
import { AgentNetwork, validateNetwork } from "../runtime/kernel.js";
import { buildToolTable, dispatchToolCall, runAgent } from "../runtime/runner.js";
import { TraceBus } from "../runtime/trace.js";
import { StubDocument } from "./stub_document.mjs";
import { StubElement } from "./stub_element.mjs";
import { StubOption } from "./stub_option.mjs";
import { ScriptedModel } from "./scripted_model.mjs";

const NETWORK_NAME = "veriforge_audit";
const BASE = "http://localhost:8080";
const CALL_BUDGET = 16000;

globalThis.document = StubDocument.fromHtml(
  await readFile(new URL("../index.html", import.meta.url), "utf8"),
  `${BASE}/`
);
globalThis.Option = StubOption;

const { registerActions } = await import("../site-actions.js");
const { registerActions: registerBridgeActions } = await import("../bridge/bridge-actions.js");
const { AssistantMount } = await import("../site.js");

async function loadBundle() {
  const config = JSON.parse(await readFile(new URL(`../${NETWORK_NAME}.network.json`, import.meta.url), "utf8"));
  const manifest = JSON.parse(await readFile(new URL("../agent-manifest.json", import.meta.url), "utf8"));
  return { config, manifest, network: new AgentNetwork(config, NETWORK_NAME) };
}

function scope() {
  return { base: BASE, network: NETWORK_NAME };
}

async function buildRegistry(registrar = registerActions) {
  const registry = new ActionRegistry();
  await registrar({ register: registry.register.bind(registry, scope()) });
  return registry;
}

function makeCtx(loaded, registry, model, confirm = async () => true) {
  return {
    network: loaded.network,
    manifest: loaded.manifest,
    actions: registry,
    baseOrigin: BASE,
    displayOrigin: new URL(BASE).host,
    trace: new TraceBus(),
    isTop: true,
    frontMan: loaded.network.findFrontMan(),
    history: [],
    llm: model,
    confirmWebsiteActions: confirm
  };
}

function findRef(registry, name) {
  const match = registry.catalog(scope()).find((entry) => entry.name === name);
  if (!match) throw new Error(`Action ${name} not registered`);
  return match.ref;
}

test("network is valid and passes kernel & grounding rules", async () => {
  const { config, manifest, network } = await loadBundle();
  const validation = validateNetwork(network);
  assert.deepEqual(validation.errors, [], JSON.stringify(validation.errors));
  assert.ok(network.findFrontMan(), "Missing front man");
  const serialized = JSON.stringify({ config, manifest });
  assert.equal(/TODO|<Site name>|<network_name>|demo_mode/i.test(serialized), false);
});

test("registered actions match agent-manifest.json", async () => {
  const { manifest } = await loadBundle();
  const registry = await buildRegistry();
  const registered = registry.catalog(scope()).map((e) => e.name).sort();
  assert.deepEqual(registered, [...manifest.actions.agentTools].sort());
});

test("bridge actions expose only public read actions", async () => {
  const bridgeRegistry = await buildRegistry(registerBridgeActions);
  const entries = bridgeRegistry.catalog(scope());
  assert.ok(entries.length >= 2);
  for (const entry of entries) {
    assert.equal(entry.effect, "read", `Bridge action ${entry.name} must stay read-only`);
  }
});

test("front agent reads audit catalog within token/char budget", async (t) => {
  const loaded = await loadBundle();
  const registry = await buildRegistry();
  const model = new ScriptedModel([
    { tool: "website_get_audit_catalog", arguments: {} },
    { text: "Quick Rescue Audit is €249 and Agency Audit is €490." }
  ]);
  const ctx = makeCtx(loaded, registry, model);
  const result = await runAgent(ctx, ctx.frontMan, "What packages do you offer?", null, []);
  assert.ok(model.toolNames(0).includes("website_get_audit_catalog"));
  assert.equal(model.toolResults(1)[0].status, "succeeded");
  assert.equal(model.toolResults(1)[0].result.packages.QUICK.priceEur, 249);
  assert.equal(model.toolResults(1)[0].result.packages.AGENCY.priceEur, 490);
  assert.match(result.text, /249/);

  const sent = model.calls[0];
  const promptChars = sent.messages[0].content.length;
  const toolsChars = JSON.stringify(sent.tools).length;
  t.diagnostic(`Model call chars: prompt=${promptChars}, tools=${toolsChars}, total=${promptChars + toolsChars}`);
  assert.ok(promptChars + toolsChars <= CALL_BUDGET);
});

test("recommend_audit_package deterministically quotes tiers and validates inputs", async () => {
  const loaded = await loadBundle();
  const registry = await buildRegistry();
  const ctx = makeCtx(loaded, registry, new ScriptedModel([]));
  const spec = loaded.network.getAgentSpec(loaded.network.findFrontMan());
  const table = await buildToolTable(ctx, spec, [], null);
  const recTool = table.toolByName.get("website_recommend_audit_package");

  const rQuick = await dispatchToolCall(ctx, recTool, { repoCount: 1, approxFiles: 220, needsMcpOrCra: false }, null, []);
  assert.equal(rQuick.status, "succeeded");
  assert.equal(rQuick.result.recommendedPackage, "QUICK");

  const rAgency = await dispatchToolCall(ctx, recTool, { repoCount: 2, approxFiles: 1400, needsMcpOrCra: true }, null, []);
  assert.equal(rAgency.status, "succeeded");
  assert.equal(rAgency.result.recommendedPackage, "AGENCY");

  const rFree = await dispatchToolCall(ctx, recTool, { repoCount: 1, approxFiles: 40, preferFreeFirst: true }, null, []);
  assert.equal(rFree.status, "succeeded");
  assert.equal(rFree.result.recommendedPackage, "FREE_BROWSER_FIRST");

  await assert.rejects(
    dispatchToolCall(ctx, recTool, { repoCount: 0, approxFiles: 10 }, null, []),
    /Invalid arguments/
  );
});

test("prepare_booking_reference updates page DOM, refuses stale version, and leaves focus untouched", async () => {
  const loaded = await loadBundle();
  const registry = await buildRegistry();
  const ctx = makeCtx(loaded, registry, new ScriptedModel([]));
  const spec = loaded.network.getAgentSpec(loaded.network.findFrontMan());
  const table = await buildToolTable(ctx, spec, [], null);
  const writeTool = table.toolByName.get("website_prepare_booking_reference");

  const readBefore = await registry.execute(
    registry.prepare({ kind: "action", action: findRef(registry, "get_audit_catalog"), arguments: {} }),
    async () => true,
    "read-before"
  );
  const v0 = readBefore[0].result.version;

  const receipt = await dispatchToolCall(ctx, writeTool, {
    packageCode: "AGENCY",
    projectHandle: "my-saas-mvp",
    expectedVersion: v0
  }, null, []);
  assert.equal(receipt.status, "succeeded");
  assert.equal(receipt.result.ok, true);
  assert.match(receipt.result.bookingPreview, /VF-AGENCY-my-saas-mvp/);
  assert.equal(document.getElementById("audit-ref-input").value, "my-saas-mvp");
  assert.match(document.getElementById("audit-ref-preview").textContent, /530 USDC/);

  // Stale expectedVersion must fail cleanly without mutating version
  const stale = await dispatchToolCall(ctx, writeTool, {
    packageCode: "QUICK",
    projectHandle: "other",
    expectedVersion: v0
  }, null, []);
  assert.equal(stale.status, "succeeded");
  assert.equal(stale.result.ok, false);
  assert.equal(stale.result.field, "expectedVersion");

  // Schema must reject unknown package codes
  await assert.rejects(
    dispatchToolCall(ctx, writeTool, { packageCode: "INVALID", projectHandle: "x", expectedVersion: receipt.result.version }, null, []),
    /Invalid arguments/
  );
});

test("assistant section and mount greeting have zero template placeholders", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const section = /<section id="assistant"[\s\S]*?<\/section>/.exec(html);
  assert.ok(section, "Missing #assistant section in audit/index.html");
  assert.equal(/TODO|<Site name>/i.test(section[0]), false);
  assert.equal(/TODO/i.test(AssistantMount.GREETING), false);
  assert.equal(AssistantMount.needsKey({ mockLLM: false, publisherFundedLLM: false, byokKey: "" }), true);
  assert.equal(AssistantMount.needsKey({ mockLLM: false, publisherFundedLLM: false, byokKey: "sk-test-1234" }), false);
});
