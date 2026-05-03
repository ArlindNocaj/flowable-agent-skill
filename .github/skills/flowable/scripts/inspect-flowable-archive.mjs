#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import AdmZip from "adm-zip";

const MODEL_PATTERNS = [
  ["BPMN", /\.(bpmn|bpmn20\.xml)$/i],
  ["CMMN", /\.(cmmn|cmmn\.xml|cmmn11|cmmn11\.xml)$/i],
  ["DMN", /\.(dmn|dmn\.xml|dmn11|dmn11\.xml)$/i],
  ["Form", /\.form$/i],
  ["Page", /\.page$/i],
  ["Image", /\.(png|jpe?g|gif|svg)$/i],
  ["Archive", /\.(bar|app|zip)$/i],
  ["JSON", /\.json$/i],
  ["XML", /\.xml$/i]
];

function usage() {
  console.error("Usage: node scripts/inspect-flowable-archive.mjs <path-to-.bar-.app-.zip-or-directory> [--json]");
  process.exit(2);
}

function classify(name) {
  const match = MODEL_PATTERNS.find(([, pattern]) => pattern.test(name));
  return match ? match[0] : "Other";
}

function walkDirectory(root, current = root) {
  const entries = [];
  for (const dirent of fs.readdirSync(current, { withFileTypes: true })) {
    if (dirent.name === "node_modules" || dirent.name === ".git" || dirent.name === ".DS_Store") continue;
    const fullPath = path.join(current, dirent.name);
    if (dirent.isDirectory()) {
      entries.push(...walkDirectory(root, fullPath));
    } else {
      const relativePath = path.relative(root, fullPath);
      entries.push({
        path: relativePath,
        size: fs.statSync(fullPath).size,
        type: classify(relativePath)
      });
    }
  }
  return entries;
}

function inspectArchive(filePath) {
  const zip = new AdmZip(filePath);
  return zip.getEntries()
    .filter((entry) => !entry.isDirectory)
    .map((entry) => ({
      path: entry.entryName,
      size: entry.header.size,
      type: classify(entry.entryName)
    }));
}

function summarize(entries) {
  const counts = new Map();
  for (const entry of entries) counts.set(entry.type, (counts.get(entry.type) || 0) + 1);
  return Object.fromEntries([...counts.entries()].sort(([a], [b]) => a.localeCompare(b)));
}

function warnings(entries) {
  const result = [];
  const types = new Set(entries.map((entry) => entry.type));
  if (!types.has("BPMN") && !types.has("CMMN") && !types.has("DMN")) {
    result.push("No BPMN, CMMN, or DMN model files detected.");
  }
  if (types.has("BPMN") && !entries.some((entry) => /\.form$/i.test(entry.path))) {
    result.push("BPMN files were found but no .form files were detected. This is fine only if forms are external or not used.");
  }
  if (entries.some((entry) => /\.(class|jar)$/i.test(entry.path))) {
    result.push("Java bytecode was found in the artifact. Flowable delegates and beans usually need to be on the runtime classpath, not only inside a deployment archive.");
  }
  return result;
}

function printMarkdown(target, entries) {
  console.log(`# Flowable Artifact Inspection\n`);
  console.log(`Path: \`${target}\`\n`);
  console.log("## Counts\n");
  for (const [type, count] of Object.entries(summarize(entries))) {
    console.log(`- ${type}: ${count}`);
  }
  console.log("\n## Files\n");
  console.log("| Type | Size | Path |");
  console.log("| --- | ---: | --- |");
  for (const entry of entries.sort((a, b) => a.path.localeCompare(b.path))) {
    console.log(`| ${entry.type} | ${entry.size} | \`${entry.path}\` |`);
  }
  const foundWarnings = warnings(entries);
  if (foundWarnings.length) {
    console.log("\n## Warnings\n");
    for (const warning of foundWarnings) console.log(`- ${warning}`);
  }
}

const args = process.argv.slice(2);
const target = args.find((arg) => !arg.startsWith("--"));
if (!target || args.includes("--help") || args.includes("-h")) usage();

const absolute = path.resolve(target);
let entries;
if (fs.statSync(absolute).isDirectory()) {
  entries = walkDirectory(absolute);
} else if (/\.(bar|app|zip)$/i.test(absolute)) {
  entries = inspectArchive(absolute);
} else {
  entries = [{ path: path.basename(absolute), size: fs.statSync(absolute).size, type: classify(absolute) }];
}

if (args.includes("--json")) {
  console.log(JSON.stringify({ path: absolute, counts: summarize(entries), warnings: warnings(entries), entries }, null, 2));
} else {
  printMarkdown(absolute, entries);
}
