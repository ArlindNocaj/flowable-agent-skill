#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { layoutProcess } from "bpmn-auto-layout";
import { bpmnToDot, bpmnToMermaid, hasBpmnDi, readText, summarizeBpmn, summaryToMarkdown } from "./lib/bpmn.mjs";

function usage() {
  console.error("Usage: node scripts/render-bpmn.mjs <process.bpmn20.xml> [--out-dir dir] [--force-layout] [--no-layout]");
  process.exit(2);
}

function argValue(args, name, fallback) {
  const index = args.indexOf(name);
  if (index === -1) return fallback;
  return args[index + 1] || fallback;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function htmlReport({ title, xml, markdown, mermaid, dot }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <style>
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #1f2933; background: #f7f8fa; }
    header { padding: 20px 24px; background: #16213a; color: white; }
    h1 { margin: 0; font-size: 22px; }
    main { padding: 20px 24px 40px; display: grid; gap: 20px; }
    section { background: white; border: 1px solid #dde2e8; border-radius: 8px; overflow: hidden; }
    h2 { margin: 0; padding: 12px 16px; font-size: 16px; background: #eef2f6; border-bottom: 1px solid #dde2e8; }
    #canvas { height: 680px; background: white; }
    .content { padding: 16px; overflow: auto; }
    pre { margin: 0; white-space: pre-wrap; overflow: auto; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #d7dde4; padding: 6px 8px; text-align: left; vertical-align: top; }
    code { background: #eef2f6; padding: 1px 4px; border-radius: 4px; }
  </style>
</head>
<body>
  <header><h1>${escapeHtml(title)}</h1></header>
  <main>
    <section>
      <h2>BPMN Viewer</h2>
      <div id="canvas"></div>
      <div id="viewer-error" class="content" hidden></div>
    </section>
    <section>
      <h2>Mermaid</h2>
      <div class="content"><pre class="mermaid">${escapeHtml(mermaid)}</pre></div>
    </section>
    <section>
      <h2>Markdown Summary</h2>
      <div class="content"><pre>${escapeHtml(markdown)}</pre></div>
    </section>
    <section>
      <h2>Graphviz DOT</h2>
      <div class="content"><pre>${escapeHtml(dot)}</pre></div>
    </section>
  </main>
  <script src="https://unpkg.com/bpmn-js@18.15.0/dist/bpmn-navigated-viewer.production.min.js"></script>
  <script type="module">
    import mermaid from "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";
    mermaid.initialize({ startOnLoad: true, securityLevel: "loose" });
  </script>
  <script>
    const bpmnXml = ${JSON.stringify(xml)};
    const errorBox = document.getElementById("viewer-error");
    async function renderBpmn() {
      if (!window.BpmnJS) throw new Error("bpmn-js did not load");
      const viewer = new BpmnJS({ container: "#canvas" });
      await viewer.importXML(bpmnXml);
      viewer.get("canvas").zoom("fit-viewport");
    }
    renderBpmn().catch((error) => {
      errorBox.hidden = false;
      errorBox.textContent = "BPMN viewer failed: " + error.message;
    });
  </script>
</body>
</html>
`;
}

const args = process.argv.slice(2);
const input = args.find((arg) => !arg.startsWith("--"));
if (!input || args.includes("--help") || args.includes("-h")) usage();

const outDir = path.resolve(argValue(args, "--out-dir", "bpmn-render"));
const sourceXml = readText(input);
let outputXml = sourceXml;
let layoutApplied = false;

if (!args.includes("--no-layout") && (args.includes("--force-layout") || !hasBpmnDi(sourceXml))) {
  outputXml = await layoutProcess(sourceXml);
  layoutApplied = true;
}

fs.mkdirSync(outDir, { recursive: true });

const summary = summarizeBpmn(outputXml);
const markdown = summaryToMarkdown(summary);
const mermaid = bpmnToMermaid(summary);
const dot = bpmnToDot(summary);
const base = path.basename(input).replace(/\.(bpmn20\.xml|bpmn|xml)$/i, "");

const laidOutPath = path.join(outDir, `${base}.laid-out.bpmn20.xml`);
const markdownPath = path.join(outDir, `${base}.summary.md`);
const mermaidPath = path.join(outDir, `${base}.mmd`);
const dotPath = path.join(outDir, `${base}.dot`);
const htmlPath = path.join(outDir, `${base}.html`);

fs.writeFileSync(laidOutPath, outputXml);
fs.writeFileSync(markdownPath, markdown);
fs.writeFileSync(mermaidPath, mermaid);
fs.writeFileSync(dotPath, dot);
fs.writeFileSync(htmlPath, htmlReport({ title: base, xml: outputXml, markdown, mermaid, dot }));

console.log(JSON.stringify({
  input: path.resolve(input),
  outDir,
  layoutApplied,
  files: {
    bpmn: laidOutPath,
    markdown: markdownPath,
    mermaid: mermaidPath,
    dot: dotPath,
    html: htmlPath
  }
}, null, 2));

