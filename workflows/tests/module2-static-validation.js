#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const workflowPath = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.resolve(__dirname, "../AI_GROWTH_OS_Module_2_Multi_API_Discovery.json");
const workflow = JSON.parse(fs.readFileSync(workflowPath, "utf8"));
const nodes = workflow.nodes || [];
const names = new Set(nodes.map((node) => node.name));
const ids = new Set(nodes.map((node) => node.id));

assert.equal(ids.size, nodes.length, "Node IDs must be unique");
assert.equal(workflow.active, false, "Workflow must remain inactive until operator approval");
assert.equal(nodes.length, 67, "Expected the reviewed 67-node discovery + AI graph");

const sourceNormalizers = nodes.filter((node) =>
  node.type === "n8n-nodes-base.code" &&
  (node.id.endsWith("_normalize_results") || node.id.endsWith("_norm"))
);
assert.equal(sourceNormalizers.length, 18, "All 18 source normalizers must remain");

const gates = nodes.filter((node) =>
  node.type === "n8n-nodes-base.if" && node.name.includes("| Enable Gate")
);
assert.equal(gates.length, 12, "All 12 optional-source gates must remain");

const merges = nodes.filter((node) => node.type === "n8n-nodes-base.merge");
assert.equal(merges.length, 3, "Expected two source-group merges and one final merge");
for (const merge of merges) {
  assert.ok((merge.parameters.numberInputs || 2) <= 10,
    `Merge node exceeds the documented 10-input maximum: ${merge.name}`);
}

const missingTargets = [];
for (const [from, connection] of Object.entries(workflow.connections || {})) {
  for (const output of connection.main || []) {
    for (const edge of output || []) {
      if (!names.has(edge.node)) missingTargets.push(`${from} -> ${edge.node}`);
    }
  }
}
assert.deepEqual(missingTargets, [], "All connection targets must exist");

const reachable = new Set(["01 | Start Business Discovery"]);
let changed = true;
while (changed) {
  changed = false;
  for (const [from, connection] of Object.entries(workflow.connections || {})) {
    if (!reachable.has(from)) continue;
    for (const output of connection.main || []) {
      for (const edge of output || []) {
        if (!reachable.has(edge.node)) {
          reachable.add(edge.node);
          changed = true;
        }
      }
    }
  }
}
const unreachable = nodes.filter((node) => !reachable.has(node.name)).map((node) => node.name);
assert.deepEqual(unreachable, [], "Every node must be reachable from the manual trigger");

for (const node of nodes.filter((item) => item.type === "n8n-nodes-base.code")) {
  assert.doesNotThrow(() => new Function(node.parameters.jsCode),
    `Code node syntax error: ${node.name}`);
}

for (const normalizer of sourceNormalizers) {
  const connected = Object.values(workflow.connections || {}).some((connection) =>
    (connection.main || []).some((output) =>
      (output || []).some((edge) => edge.node === normalizer.name)
    )
  );
  assert.ok(connected, `Source normalizer is not connected: ${normalizer.name}`);
}

const aiGates = nodes.filter((node) => node.type === "n8n-nodes-base.if" && node.name.startsWith("AI-"));
assert.equal(aiGates.length, 4, "All four AI provider selection gates must remain");
const aiHttp = nodes.filter((node) => node.type === "n8n-nodes-base.httpRequest" && node.name.startsWith("AI-"));
assert.equal(aiHttp.length, 4, "All four AI provider HTTP nodes must remain");
const aiParsers = nodes.filter((node) => node.type === "n8n-nodes-base.code" && node.name.startsWith("AI-"));
assert.equal(aiParsers.length, 4, "All four AI provider parsers must remain");

const adapterContracts = nodes.filter((node) =>
  node.type === "n8n-nodes-base.code" &&
  /Dataset Adapter Contract/.test(node.name)
);
assert.equal(adapterContracts.length, 4,
  "Overture, Foursquare OS Places, OpenCity and CSV/XLSX must remain explicitly marked as adapter contracts");

console.log(JSON.stringify({
  ok: true,
  workflow: workflow.name,
  nodes: nodes.length,
  sourceNormalizers: sourceNormalizers.length,
  optionalSourceGates: gates.length,
  aiProviderGates: aiGates.length,
  aiProviderHttpNodes: aiHttp.length,
  aiProviderParsers: aiParsers.length,
  mergeInputs: merges.map((merge) => merge.parameters.numberInputs || 2),
  adapterContracts: adapterContracts.length,
  active: workflow.active
}, null, 2));
