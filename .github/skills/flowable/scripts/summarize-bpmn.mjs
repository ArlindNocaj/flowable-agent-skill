#!/usr/bin/env node
import { bpmnToDot, bpmnToMermaid, readText, summarizeBpmn, summaryToMarkdown } from "./lib/bpmn.mjs";

function usage() {
  console.error("Usage: node scripts/summarize-bpmn.mjs <process.bpmn20.xml> [--json|--mermaid|--dot|--markdown]");
  process.exit(2);
}

const args = process.argv.slice(2);
const file = args.find((arg) => !arg.startsWith("--"));
if (!file || args.includes("--help") || args.includes("-h")) usage();

const xml = readText(file);
const summary = summarizeBpmn(xml);

if (args.includes("--json")) {
  console.log(JSON.stringify(summary, null, 2));
} else if (args.includes("--mermaid")) {
  console.log(bpmnToMermaid(summary));
} else if (args.includes("--dot")) {
  console.log(bpmnToDot(summary));
} else {
  console.log(summaryToMarkdown(summary));
}

