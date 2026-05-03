import fs from "node:fs";
import { XMLParser } from "fast-xml-parser";

export const FLOW_NODE_TYPES = new Set([
  "startEvent",
  "endEvent",
  "intermediateCatchEvent",
  "intermediateThrowEvent",
  "boundaryEvent",
  "userTask",
  "serviceTask",
  "scriptTask",
  "businessRuleTask",
  "sendTask",
  "receiveTask",
  "manualTask",
  "callActivity",
  "subProcess",
  "exclusiveGateway",
  "parallelGateway",
  "inclusiveGateway",
  "eventBasedGateway"
]);

const TASK_LIKE = new Set([
  "userTask",
  "serviceTask",
  "scriptTask",
  "businessRuleTask",
  "sendTask",
  "receiveTask",
  "manualTask",
  "callActivity",
  "subProcess"
]);

export function readText(filePath) {
  return fs.readFileSync(filePath, "utf8");
}

export function localName(name) {
  return String(name || "").replace(/^@_/, "").split(":").pop();
}

export function toArray(value) {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

export function parseXml(xml) {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    textNodeName: "#text",
    trimValues: true,
    parseTagValue: false,
    parseAttributeValue: false,
    allowBooleanAttributes: true,
    alwaysCreateTextNode: false
  });

  return parser.parse(xml);
}

export function getAttr(node, wantedName) {
  if (!node || typeof node !== "object") return undefined;
  const wanted = localName(wantedName);
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith("@_") && localName(key) === wanted) {
      return value === undefined || value === null ? undefined : String(value);
    }
  }
  return undefined;
}

export function getChildren(node, wantedLocalName) {
  if (!node || typeof node !== "object") return [];
  const children = [];
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith("@_") || key === "#text") continue;
    if (!wantedLocalName || localName(key) === wantedLocalName) {
      for (const item of toArray(value)) {
        children.push([localName(key), item]);
      }
    }
  }
  return children;
}

export function firstChild(node, wantedLocalName) {
  return getChildren(node, wantedLocalName)[0]?.[1];
}

export function textContent(value) {
  if (value === undefined || value === null) return "";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value).trim();
  }
  if (Array.isArray(value)) return value.map(textContent).filter(Boolean).join(" ");
  if (typeof value === "object") {
    if (value["#text"] !== undefined) return textContent(value["#text"]);
    return Object.entries(value)
      .filter(([key]) => !key.startsWith("@_"))
      .map(([, child]) => textContent(child))
      .filter(Boolean)
      .join(" ");
  }
  return "";
}

export function getDefinitions(parsed) {
  for (const [key, value] of Object.entries(parsed || {})) {
    if (localName(key) === "definitions") return value;
  }
  throw new Error("No BPMN definitions element found");
}

export function hasBpmnDi(xml) {
  return /<[^>]*(?:bpmndi:)?BPMNDiagram\b/.test(xml);
}

function collectEventDefinitions(node) {
  return getChildren(node)
    .map(([name, child]) => {
      if (!name.endsWith("EventDefinition")) return null;
      const details = { type: name };
      const timer = firstChild(child, "timeDate") || firstChild(child, "timeDuration") || firstChild(child, "timeCycle");
      if (timer) details.value = textContent(timer);
      const ref = getAttr(child, "messageRef") || getAttr(child, "signalRef") || getAttr(child, "errorRef") || getAttr(child, "escalationRef");
      if (ref) details.ref = ref;
      return details;
    })
    .filter(Boolean);
}

function collectMultiInstance(node) {
  const multi = firstChild(node, "multiInstanceLoopCharacteristics");
  if (!multi) return undefined;
  const result = {
    isSequential: getAttr(multi, "isSequential") === "true",
    collection: getAttr(multi, "collection"),
    elementVariable: getAttr(multi, "elementVariable"),
    completionCondition: textContent(firstChild(multi, "completionCondition"))
  };
  return Object.fromEntries(Object.entries(result).filter(([, value]) => value !== undefined && value !== ""));
}

function collectNode(tag, node) {
  const eventDefinitions = collectEventDefinitions(node);
  const result = {
    id: getAttr(node, "id"),
    name: getAttr(node, "name"),
    type: tag,
    default: getAttr(node, "default"),
    formKey: getAttr(node, "formKey"),
    assignee: getAttr(node, "assignee"),
    candidateUsers: getAttr(node, "candidateUsers"),
    candidateGroups: getAttr(node, "candidateGroups"),
    dueDate: getAttr(node, "dueDate"),
    priority: getAttr(node, "priority"),
    class: getAttr(node, "class"),
    delegateExpression: getAttr(node, "delegateExpression"),
    expression: getAttr(node, "expression"),
    implementationType: getAttr(node, "type"),
    topic: getAttr(node, "topic"),
    calledElement: getAttr(node, "calledElement"),
    async: getAttr(node, "async"),
    exclusive: getAttr(node, "exclusive"),
    eventDefinitions: eventDefinitions.length ? eventDefinitions : undefined,
    multiInstance: collectMultiInstance(node)
  };

  return Object.fromEntries(Object.entries(result).filter(([, value]) => value !== undefined && value !== ""));
}

function collectFlow(node) {
  const condition = firstChild(node, "conditionExpression");
  const result = {
    id: getAttr(node, "id"),
    name: getAttr(node, "name"),
    sourceRef: getAttr(node, "sourceRef"),
    targetRef: getAttr(node, "targetRef"),
    condition: condition ? textContent(condition) : undefined
  };
  return Object.fromEntries(Object.entries(result).filter(([, value]) => value !== undefined && value !== ""));
}

export function summarizeBpmn(xml) {
  const parsed = parseXml(xml);
  const definitions = getDefinitions(parsed);
  const processes = [];

  for (const [, processNode] of getChildren(definitions, "process")) {
    const process = {
      id: getAttr(processNode, "id"),
      name: getAttr(processNode, "name"),
      isExecutable: getAttr(processNode, "isExecutable"),
      nodes: [],
      sequenceFlows: []
    };

    for (const [tag, child] of getChildren(processNode)) {
      if (FLOW_NODE_TYPES.has(tag)) {
        process.nodes.push(collectNode(tag, child));
      } else if (tag === "sequenceFlow") {
        process.sequenceFlows.push(collectFlow(child));
      }
    }

    processes.push(process);
  }

  return {
    targetNamespace: getAttr(definitions, "targetNamespace"),
    exporter: getAttr(definitions, "exporter"),
    exporterVersion: getAttr(definitions, "exporterVersion"),
    processes
  };
}

export function nodeLabel(node) {
  const base = node.name || node.id || node.type;
  if (TASK_LIKE.has(node.type)) return `${base}\n${node.type}`;
  if (node.type.endsWith("Gateway")) return `${base || node.type}\n${node.type}`;
  return base;
}

function mermaidId(id) {
  return `n_${String(id || "missing").replace(/[^A-Za-z0-9_]/g, "_")}`;
}

function mermaidLabel(text) {
  return String(text || "")
    .replace(/"/g, "#quot;")
    .replace(/\|/g, "/")
    .replace(/\r?\n/g, "<br/>");
}

function mermaidNode(node) {
  const id = mermaidId(node.id);
  const label = mermaidLabel(nodeLabel(node));
  if (node.type === "startEvent" || node.type === "endEvent") return `${id}(("${label}"))`;
  if (node.type.endsWith("Gateway")) return `${id}{"${label}"}`;
  return `${id}["${label}"]`;
}

export function bpmnToMermaid(summary) {
  const lines = ["flowchart TD"];
  for (const process of summary.processes) {
    lines.push(`  %% ${process.name || process.id || "process"}`);
    for (const node of process.nodes) {
      if (!node.id) continue;
      lines.push(`  ${mermaidNode(node)}`);
    }
    for (const flow of process.sequenceFlows) {
      if (!flow.sourceRef || !flow.targetRef) continue;
      const source = mermaidId(flow.sourceRef);
      const target = mermaidId(flow.targetRef);
      const label = mermaidLabel(flow.name || flow.condition || "");
      lines.push(label ? `  ${source} -->|"${label}"| ${target}` : `  ${source} --> ${target}`);
    }
  }
  return `${lines.join("\n")}\n`;
}

function dotId(id) {
  return `"${String(id || "missing").replace(/"/g, '\\"')}"`;
}

function dotLabel(text) {
  return String(text || "").replace(/"/g, '\\"').replace(/\r?\n/g, "\\n");
}

export function bpmnToDot(summary) {
  const lines = ["digraph BPMN {", "  rankdir=LR;", "  node [shape=box, style=\"rounded\"];"];
  for (const process of summary.processes) {
    lines.push(`  subgraph cluster_${String(process.id || "process").replace(/[^A-Za-z0-9_]/g, "_")} {`);
    lines.push(`    label="${dotLabel(process.name || process.id || "process")}";`);
    for (const node of process.nodes) {
      if (!node.id) continue;
      let shape = "box";
      if (node.type === "startEvent" || node.type === "endEvent") shape = "circle";
      if (node.type.endsWith("Gateway")) shape = "diamond";
      lines.push(`    ${dotId(node.id)} [label="${dotLabel(nodeLabel(node))}", shape=${shape}];`);
    }
    for (const flow of process.sequenceFlows) {
      if (!flow.sourceRef || !flow.targetRef) continue;
      const label = flow.name || flow.condition || "";
      lines.push(`    ${dotId(flow.sourceRef)} -> ${dotId(flow.targetRef)}${label ? ` [label="${dotLabel(label)}"]` : ""};`);
    }
    lines.push("  }");
  }
  lines.push("}");
  return `${lines.join("\n")}\n`;
}

function markdownTable(headers, rows) {
  if (!rows.length) return "";
  const escape = (value) => String(value ?? "").replace(/\|/g, "\\|").replace(/\r?\n/g, "<br>");
  const lines = [
    `| ${headers.join(" | ")} |`,
    `| ${headers.map(() => "---").join(" | ")} |`
  ];
  for (const row of rows) lines.push(`| ${row.map(escape).join(" | ")} |`);
  return lines.join("\n");
}

export function summaryToMarkdown(summary) {
  const lines = ["# BPMN Summary", ""];
  if (summary.targetNamespace) lines.push(`Target namespace: \`${summary.targetNamespace}\``, "");

  for (const process of summary.processes) {
    lines.push(`## ${process.name || process.id || "Process"}`, "");
    lines.push(`- ID: \`${process.id || ""}\``);
    if (process.isExecutable !== undefined) lines.push(`- Executable: \`${process.isExecutable}\``);
    lines.push(`- Nodes: ${process.nodes.length}`);
    lines.push(`- Sequence flows: ${process.sequenceFlows.length}`);
    lines.push("");

    const nodeRows = process.nodes.map((node) => [
      node.id,
      node.name || "",
      node.type,
      [
        node.formKey ? `form=${node.formKey}` : "",
        node.assignee ? `assignee=${node.assignee}` : "",
        node.candidateGroups ? `groups=${node.candidateGroups}` : "",
        node.implementationType ? `type=${node.implementationType}` : "",
        node.topic ? `topic=${node.topic}` : "",
        node.class ? `class=${node.class}` : "",
        node.delegateExpression ? `delegate=${node.delegateExpression}` : "",
        node.calledElement ? `called=${node.calledElement}` : ""
      ].filter(Boolean).join("; ")
    ]);
    lines.push(markdownTable(["ID", "Name", "Type", "Flowable details"], nodeRows), "");

    const flowRows = process.sequenceFlows.map((flow) => [
      flow.id,
      flow.sourceRef,
      flow.targetRef,
      flow.name || "",
      flow.condition || ""
    ]);
    lines.push(markdownTable(["ID", "Source", "Target", "Name", "Condition"], flowRows), "");
  }

  return `${lines.filter((line, index, arr) => !(line === "" && arr[index - 1] === "")).join("\n")}\n`;
}
