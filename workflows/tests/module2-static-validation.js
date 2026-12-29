#!/usr/bin/env node
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const workflowPath = path.join(__dirname, "..", "AI_GROWTH_OS_Module_2_Multi_API_Discovery.json");
const workflow = JSON.parse(fs.readFileSync(workflowPath, "utf8"));
const nodes = workflow.nodes || [];
const names = new Set(nodes.map(node => node.name));
const ids = new Set(nodes.map(node => node.id));
const config = {city:"Bengaluru",state:"Karnataka",country:"India",latitude:12.9716,longitude:77.5946,limit:20,category:"business",ai_qualification_limit:5};
let passed = 0;
function ok(condition, message) { assert.ok(condition, message); passed++; }
function runCode(node, inputItems, nodeLookup = {}) {
  const input = {all:() => inputItems.map(json => ({json}))};
  const lookup = name => nodeLookup[name] || {all:() => [],first:() => ({json:config})};
  return new Function("$input", "$", node.parameters.jsCode)(input, lookup);
}

ok(nodes.length === 79, "Expected 79 nodes after adding gated SQLite persistence.");
ok(ids.size === nodes.length, "Node IDs must be unique.");
ok(workflow.active === false, "Workflow must remain inactive.");

const stale = Object.keys(workflow.connections || {}).filter(name => !names.has(name));
ok(stale.length === 0, "No stale connection source keys.");
const missingTargets = [];
for (const [from, connection] of Object.entries(workflow.connections || {})) {
  for (const output of connection.main || []) for (const edge of output || []) if (!names.has(edge.node)) missingTargets.push(from + " -> " + edge.node);
}
ok(missingTargets.length === 0, "All connection targets must exist.");

const reachable = new Set(nodes.filter(node => node.type.endsWith("Trigger") || node.type === "n8n-nodes-base.webhook").map(node => node.name));
let changed = true;
while (changed) {
  changed = false;
  for (const [from, connection] of Object.entries(workflow.connections || {})) {
    if (!reachable.has(from)) continue;
    for (const output of connection.main || []) for (const edge of output || []) {
      if (!reachable.has(edge.node)) { reachable.add(edge.node); changed = true; }
    }
  }
}
ok(nodes.every(node => reachable.has(node.name)), "Every node must be reachable from at least one workflow trigger.");

const codeNodes = nodes.filter(node => node.type === "n8n-nodes-base.code");
const codeSyntaxErrors = [];
for (const node of codeNodes) try { new Function("$input", "$", node.parameters.jsCode); } catch (error) { codeSyntaxErrors.push(node.name + ": " + error.message); }
ok(codeSyntaxErrors.length === 0, "All Code node scripts must compile: " + codeSyntaxErrors.join("; "));

const sourceIds = [
 "mappls_norm","geoapify_norm","fsq_norm","google_norm","tomtom_norm","here_norm",
 "node_src_01_openstreetmap_overpass_normalize_results","node_src_04_wikidata_sparql_normalize_results",
 "node_src_02_langsearch_web_search_normalize_results","node_src_03_searxng_metasearch_normalize_results",
 "node_src_06_overture_maps_dataset_normalize_results","node_src_05_foursquare_os_places_dataset_normalize_results",
 "node_src_07_data_gov_in_normalize_results","node_src_08_opencity_bengaluru_datasets_normalize_results",
 "node_src_09_google_alerts_rss_normalize_results","node_src_15_csv_xlsx_licensed_imports_normalize_results",
 "node_src_11_common_crawl_index_normalize_results","node_src_12_internet_archive_cdx_normalize_results"
];
const normalizers = sourceIds.map(id => nodes.find(node => node.id === id));
ok(normalizers.every(Boolean) && normalizers.length === 18, "All 18 source normalizers must exist.");
ok(normalizers.every(node => node.parameters.mode === "runOnceForAllItems" && node.parameters.jsCode.includes("$input.all()") && !/\$json\b/.test(node.parameters.jsCode)), "All 18 normalizers must use $input.all() in all-items mode.");

const gates = nodes.filter(node => node.type === "n8n-nodes-base.if" && node.name.includes("Enable Gate") && !node.name.includes("SQLite"));
ok(gates.length === 17, "The 17 non-file source branches must have independent enable gates; file imports use their own secure gates.");
const merges = nodes.filter(node => node.type === "n8n-nodes-base.merge");
ok(merges.length === 3 && merges.every(node => (node.parameters.numberInputs || 2) <= 10) && merges.find(node => node.name.includes("10–18"))?.parameters.numberInputs === 8, "Three append merges; the second merge must have eight connected source inputs after file-import isolation.");
const adapters = nodes.filter(node => node.name.includes("Overture Maps Dataset | DuckDB Adapter Request") || node.name.includes("Foursquare OS Places Dataset | Iceberg Adapter Request"));
ok(adapters.length === 2 && adapters.every(node => node.type === "n8n-nodes-base.httpRequest" && node.parameters.method === "POST"), "Overture and Foursquare OS must call their configured local dataset query adapters.");

const fixtures = {
 "Mappls":[{results:[{placeName:"Fixture Mappls",eLoc:"m1",placeAddress:"MG Road",website:"https://mappls.example"}]}],
 "Geoapify":[{features:[{properties:{name:"Fixture Geo",place_id:"g1",formatted:"MG Road",website:"https://geo.example"}}]}],
 "Foursquare":[{results:[{name:"Fixture Foursquare",fsq_id:"f1",location:{formatted_address:"MG Road",latitude:12.97,longitude:77.59},tel:"+911234567890"}]}],
 "Google":[{places:[{id:"p1",displayName:{text:"Fixture Google"},formattedAddress:"MG Road",websiteUri:"https://google.example"}]}],
 "TomTom":[{results:[{id:"t1",poi:{name:"Fixture TomTom"},address:{freeformAddress:"MG Road"},position:{lat:12.97,lon:77.59}}]}],
 "HERE":[{items:[{id:"h1",title:"Fixture HERE",address:{label:"MG Road"},position:{lat:12.97,lng:77.59}}]}],
 "OpenStreetMap Overpass":[{elements:[{type:"node",id:123,lat:12.97,lon:77.59,tags:{name:"Fixture OSM",shop:"cafe",website:"https://osm.example"}}]}],
 "Wikidata SPARQL":[{results:{bindings:[{item:{value:"http://www.wikidata.org/entity/Q1"},itemLabel:{value:"Fixture Wiki"},website:{value:"https://wiki.example"}}]}}],
 "LangSearch Web Search":[{data:{webPages:{value:[{name:"Fixture Web",url:"https://web.example"}]}}}],
 "SearXNG Metasearch":[{results:[{title:"Fixture SearX",url:"https://searx.example"}]}],
 "Overture Maps Dataset":[{results:[{id:"ov-1",name:"Fixture Overture Cafe",category:"cafe",address:"MG Road",latitude:12.97,longitude:77.59,website:"https://overture.example",email:"overture@example.test"}]}],
 "Foursquare OS Places Dataset":[{results:[{fsq_place_id:"fsq-os-1",name:"Fixture FSQ OS Cafe",address:"MG Road",latitude:12.97,longitude:77.59,website:"https://fsqos.example",email:"fsqos@example.test"}]}],
 "data.gov.in":[{records:[{name:"Fixture DataGov",id:"d1"}]}],
 "OpenCity Bengaluru Datasets":[{success:true,result:{results:[{name:"fixture-dataset",title:"Fixture dataset",url:"",resources:[]}]}}],
 "Google Alerts RSS":[{title:"Fixture Alert",link:"https://alert.example",guid:"rss1"}],
 "CSV XLSX Licensed Imports":[{row:{businessName:"Fixture Imported Cafe",address:"MG Road",phone:"+911234567890",website:"https://imported.example",id:"csv-1"}}],
 "Common Crawl Index":[{data:'{"urlkey":"example","timestamp":"20260101000000","url":"https://crawl.example","status":"200"}'}],
 "Internet Archive CDX":[[["urlkey","timestamp","original","mimetype","statuscode"],["example","20260101000000","https://archive.example","text/html","200"]]]
};
const fixtureFailures = [];
for (const node of normalizers) {
  const source = node.parameters.jsCode.match(/const source = "([^"]+)"/)?.[1];
  const input = fixtures[source] || [{results:[{name:"Fallback",id:"fixture"}]}];
  try {
    const output = runCode(node,input);
    let valid = Array.isArray(output) && output.length > 0;
    if (source === "OpenCity Bengaluru Datasets") valid = valid && output[0].json.recordType === "dataset_discovery_candidate" && !!output[0].json.sourceUrl;
    else if (["Google Alerts RSS","Common Crawl Index","Internet Archive CDX","LangSearch Web Search","SearXNG Metasearch"].includes(source)) valid = valid && output[0].json.recordType === "web_discovery_candidate" && !!output[0].json.sourceUrl;
    else valid = valid && !!output[0].json.businessName;
    if (source === "Google") valid = valid && output[0].json.businessName === "Fixture Google";
    if (source === "TomTom") valid = valid && output[0].json.businessName === "Fixture TomTom";
    if (source === "OpenStreetMap Overpass") valid = valid && output[0].json.website === "https://osm.example";
    if (!valid) fixtureFailures.push(source + ": unexpected normalized output");
  } catch (error) { fixtureFailures.push(source + ": " + error.message); }
}
ok(fixtureFailures.length === 0, "All 18 source fixtures must pass: " + fixtureFailures.join("; "));

const disabled = runCode(normalizers[0],[config]);
ok(disabled[0].json.adapterStatus === "disabled", "A false source gate must produce an explicit disabled status.");

const dedupe = nodes.find(node => node.id === "dedupe");
const leads = runCode(dedupe,[
 {businessName:"Cafe One",address:"MG Road",city:"Bengaluru",discoverySource:"A",sourceRecordId:"1"},
 {businessName:"Cafe One",address:"MG Road",city:"Bengaluru",email:"cafe@example.test",discoverySource:"B",sourceRecordId:"2"},
 {discoverySource:"C",sourceRecordId:"only-id"},
 {businessName:"No Website Cafe",address:"Indiranagar",city:"Bengaluru",discoverySource:"D",sourceRecordId:"4"}
],{"02 | Configure India Search":{first:() => ({json:config})}});
ok(leads.length === 3, "Deduplication should combine one duplicate pair but retain ID-only and no-website leads.");
ok(leads.find(item => item.json.businessName === "Cafe One").json.sourceCount === 2, "Duplicate provenance must be preserved.");
ok(leads.find(item => item.json.businessName === "Cafe One").json.email === "cafe@example.test", "Deduplication must merge a public email found on a later source observation.");
ok(leads.some(item => item.json.sourceRecordId === "only-id"), "Source-ID-only records must survive.");
ok(leads.some(item => item.json.businessName === "No Website Cafe" && !item.json.website), "Businesses without websites must survive.");

const parsers = nodes.filter(node => node.type === "n8n-nodes-base.code" && node.name.startsWith("AI-") && node.name.includes("Parse"));
ok(parsers.length === 4, "Four AI response parsers must remain.");
const aiFailures = [];
for (const node of parsers) {
  const gemini = node.name.includes("Gemini");
  const body = gemini
    ? {candidates:[{content:{parts:[{text:'{"website_opportunity_score":70,"priority":"high"}'}]}}]}
    : {choices:[{message:{content:'{"website_opportunity_score":70,"priority":"high"}'}}]};
  const output = runCode(node,[body],{"09 | Merge Duplicate Businesses & Preserve Provenance":{all:() => [{json:{businessName:"Fixture Cafe"}}]}});
  if (output[0].json.aiStatus !== "qualified_for_human_review" || output[0].json.aiQualification?.website_opportunity_score !== 70) aiFailures.push(node.name);
}
ok(aiFailures.length === 0, "All four AI parsers must pass response fixtures: " + aiFailures.join(", "));

const openCity = nodes.find(node => node.name === "SRC-08 | OpenCity Bengaluru Datasets | CKAN Package Search");
ok(openCity && openCity.type === "n8n-nodes-base.httpRequest" && String(openCity.parameters.url).includes("OPENCITY_BASE_URL") && String(openCity.parameters.url).includes("/api/3/action/package_search"), "OpenCity must use public CKAN package-search API.");
const openCityNorm = nodes.find(node => node.name === "SRC-08 | OpenCity Bengaluru Datasets | Normalize Results");
const openCityOut = runCode(openCityNorm,[{success:true,result:{results:[{name:"fixture-dataset",title:"Fixture dataset",resources:[]}]}}],{"02 | Configure India Search":{first:() => ({json:config})}});
ok(openCityOut[0].json.recordType === "dataset_discovery_candidate" && openCityOut[0].json.sourceUrl === "https://data.opencity.in/dataset/fixture-dataset", "OpenCity must be labelled as dataset candidate, not business.");

const overtureNorm = nodes.find(node => node.name === "SRC-06 | Overture Maps Dataset | Normalize Results");
const overtureEmail = runCode(overtureNorm,[{results:[{id:"ov-email",name:"Overture Email Cafe",email:"overture@example.test"}]}]);
ok(overtureEmail[0].json.email === "overture@example.test", "Overture public email must survive normalization.");
const fsqOsNorm = nodes.find(node => node.name === "SRC-05 | Foursquare OS Places Dataset | Normalize Results");
const fsqEmail = runCode(fsqOsNorm,[{results:[{fsq_place_id:"fsq-email",name:"FSQ Email Cafe",email:"fsq@example.test"}]}]);
ok(fsqEmail[0].json.email === "fsq@example.test", "Foursquare OS public email must survive normalization.");

const csvNorm = nodes.find(node => node.id === "node_src_15_csv_xlsx_licensed_imports_normalize_results");
const csvOut = runCode(csvNorm,[{row:{businessName:"Fixture Imported Cafe",address:"MG Road",phone:"+911234567890",website:"https://imported.example",id:"csv-1"}}]);
ok(csvOut[0].json.businessName === "Fixture Imported Cafe" && csvOut[0].json.website === "https://imported.example", "CSV/XLSX imported rows must normalize into business records.");
const uploadNodes = nodes.filter(node => node.type === "n8n-nodes-base.webhook");
ok(uploadNodes.length === 2 && uploadNodes.every(node => node.parameters.options.rawBody === true), "CSV and XLSX uploads must use raw-body webhooks.");
const uploadGates = nodes.filter(node => node.name.includes("Secure Upload Gate"));
ok(uploadGates.length === 2 && uploadGates.every(node => node.parameters.conditions.conditions.some(condition => String(condition.leftValue).includes("FILE_IMPORT_TOKEN")) && node.parameters.conditions.conditions.some(condition => String(condition.leftValue).includes("x-import-token"))), "Both file upload routes must require the configured secret header token.");
const extractNodes = nodes.filter(node => node.type === "n8n-nodes-base.extractFromFile");
ok(extractNodes.length === 2 && extractNodes.some(node => node.parameters.operation === "csv") && extractNodes.some(node => node.parameters.operation === "xlsx"), "CSV and XLSX must use native Extract From File nodes.");
for (const [id,count] of [["node_src_03_searxng_metasearch_enable_gate",2],["node_src_06_overture_maps_dataset_enable_gate",2],["node_src_05_foursquare_os_places_dataset_enable_gate",3],["node_src_09_google_alerts_rss_enable_gate",2],["node_src_11_common_crawl_index_enable_gate",2],["node_src_12_internet_archive_cdx_enable_gate",2]]) {
 const g=nodes.find(n=>n.id===id);
 ok(g && g.parameters.conditions.combinator==="and" && g.parameters.conditions.conditions.length===count,id+" must fail closed when configuration is missing.");
}
const router = nodes.find(node => node.name === "AI-00 | Route to Selected AI Provider");
ok(router && router.parameters.rules.values.length === 4, "One AI Switch must have four provider rules.");
ok(router.parameters.rules.values.every(rule => rule.conditions.conditions.some(condition => String(condition.leftValue).includes("AI_PROVIDER")) && rule.conditions.conditions.some(condition => String(condition.leftValue).includes("aiEligible"))), "AI routes must require explicit provider selection and aiEligible=true.");
const routerOutputs = workflow.connections[router.name].main || [];
ok(routerOutputs.length === 5 && routerOutputs[4]?.[0]?.node === "10 | Return Discovered Leads", "Switch fallback must bypass AI and return the leads.");

const httpNodes = nodes.filter(node => node.type === "n8n-nodes-base.httpRequest");
ok(httpNodes.length > 0 && httpNodes.every(node => node.retryOnFail === true && node.maxTries === 3), "HTTP requests must use bounded retries.");
const rss = nodes.find(node => node.name === "SRC-09 | Google Alerts RSS | RSS Read");
ok(rss && rss.alwaysOutputData === true, "RSS must emit an item for an empty feed.");
const commonCrawl = nodes.find(node => node.name === "SRC-11 | Common Crawl Index | API Request");
ok(commonCrawl.parameters.options.response.response.responseFormat === "text", "Common Crawl response must be parsed as line-delimited text.");
const ccCatalog = nodes.find(node => node.id === "node_src_11_common_crawl_catalog_request");
const ccSelect = nodes.find(node => node.id === "node_src_11_common_crawl_select_latest_index");
ok(ccCatalog && ccCatalog.parameters.url === "https://index.commoncrawl.org/collinfo.json" && ccSelect && ccSelect.parameters.jsCode.includes("cdx-api"), "Common Crawl must resolve the latest index automatically before querying.");
const ccLatest = runCode(ccSelect,[{id:"CC-MAIN-2026-10","cdx-api":"https://index.commoncrawl.org/CC-MAIN-2026-10-index"},{id:"CC-MAIN-2026-51","cdx-api":"https://index.commoncrawl.org/CC-MAIN-2026-51-index"}]);
ok(ccLatest[0].json.indexId === "CC-MAIN-2026-51", "Common Crawl resolver must select the newest available index.");
const configNode = nodes.find(node => node.name === "02 | Configure India Search");
ok(configNode.parameters.assignments.assignments.find(item => item.name === "ai_qualification_limit")?.value === 5, "AI per-run limit must default to five.");

console.log("PASS: " + passed + " Module 2 structural and fixture assertions.");
console.log("PASS: 18/18 source normalizer fixtures; 4/4 AI parser fixtures.");
console.log("PASS: dedupe/provenance, no-website retention, ID-only retention and AI limit.");

const ccGate = nodes.find(node => node.name === "SRC-11 | Common Crawl Index | Enable Gate");
ok(workflow.connections[ccGate.name].main[1]?.[0]?.node === "SRC-11 | Common Crawl Index | Normalize Results", "Disabled Common Crawl must emit a status item so the append merge does not wait forever.");

ok(gates.every(gate => (workflow.connections[gate.name]?.main?.[1] || []).length === 1), "Every disabled source gate must route to its normalizer and emit a status item.");
const mergeA = nodes.find(node => node.name === "08A | Append Discovery Sources 01–09");
const mergeB = nodes.find(node => node.name === "08B | Append Discovery Sources 10–18");
const inputEdges = targetName => Object.values(workflow.connections).flatMap(connection => connection.main || []).flat().filter(edge => edge.node === targetName);
ok(inputEdges(mergeA.name).length === 9 && inputEdges(mergeB.name).length === 8, "Append merge input counts must exactly match connected source branches.");
const dataGovGate = nodes.find(node => node.name === "SRC-07 | data.gov.in | Enable Gate");
ok(dataGovGate.parameters.conditions.conditions.some(condition => String(condition.leftValue).includes("DATA_GOV_IN_RESOURCE_ID")), "data.gov.in must also require its resource ID.");

const fileNormalizer = nodes.find(node => node.id === "node_src_15_csv_xlsx_licensed_imports_normalize_results");
ok(workflow.connections[fileNormalizer.name].main[0]?.[0]?.node === "09 | Merge Duplicate Businesses & Preserve Provenance", "CSV/XLSX uploads must bypass the manual-run multi-source merge.");
ok(!names.has("SRC-15 | CSV XLSX Licensed Imports | Enable Gate") && !names.has("SRC-15 | CSV XLSX Licensed Imports | Manual Trigger Status"), "Remove the unused manual file-import placeholder branch.");
const apiKeyRequirements = {
 "SRC-16 | Mappls | Enable Gate":"MAPPLS_API_KEY",
 "SRC-18 | Geoapify | Enable Gate":"GEOAPIFY_API_KEY",
 "SRC-19 | Foursquare | Enable Gate":"FOURSQUARE_API_KEY",
 "SRC-20 | Google Places | Enable Gate":"GOOGLE_MAPS_API_KEY",
 "SRC-21 | TomTom | Enable Gate":"TOMTOM_API_KEY",
 "SRC-22 | HERE | Enable Gate":"HERE_API_KEY",
 "SRC-02 | LangSearch Web Search | Enable Gate":"LANGSEARCH_API_KEY",
 "SRC-07 | data.gov.in | Enable Gate":"DATA_GOV_IN_API_KEY"
};
for (const [name,key] of Object.entries(apiKeyRequirements)) {
 const gate=nodes.find(node=>node.name===name);
 ok(gate && gate.parameters.conditions.conditions.some(condition=>String(condition.leftValue).includes(key)), name+" must fail closed when its API key is missing.");
}
const providerKeys=["OPENROUTER_API_KEY","GEMINI_API_KEY","NVIDIA_API_KEY","GROQ_API_KEY"];
ok(router.parameters.rules.values.every((rule,index)=>rule.conditions.conditions.some(condition=>String(condition.leftValue).includes(providerKeys[index]))), "Each AI provider route must require its own configured key.");
const unkeyed = runCode(dedupe,[{businessName:"Name Only Prospect",discoverySource:"CSV XLSX Licensed Imports"}]);
ok(unkeyed.length===1 && unkeyed[0].json.businessName==="Name Only Prospect", "A business with no website, phone, address, city or provider ID must not be dropped.");
const noConfig = runCode(csvNorm,[{row:{businessName:"Webhook Imported Prospect",id:"webhook-1"}}],{"02 | Configure India Search":{isExecuted:false,first:()=>{throw new Error("Manual config was not executed");}}});
ok(noConfig[0].json.businessName==="Webhook Imported Prospect", "Webhook import normalizer must not require the manual trigger's configuration node.");
const webhookDedupe = runCode(dedupe,[{businessName:"Webhook Imported Prospect",discoverySource:"CSV XLSX Licensed Imports",sourceRecordId:"webhook-1"}],{"02 | Configure India Search":{isExecuted:false,first:()=>{throw new Error("Manual config was not executed");}}});
ok(webhookDedupe.length===1 && webhookDedupe[0].json.aiEligible===true, "Webhook imports must dedupe and apply a safe default AI limit without manual-run config.");

console.log("NOTE: This is a local fixture/static harness, not an execution in a live n8n instance.");
