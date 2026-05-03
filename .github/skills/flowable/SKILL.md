---
name: flowable
description: Work with Flowable BPMN/CMMN/DMN models, .bar/.app/.zip archives, onboarding workflows, Flowable Work/Design/Control, deployments, user tasks, forms, service tasks, external workers, and Flowable Java/REST APIs. Use for inspecting, explaining, visualizing, editing, validating, packaging, or deploying Flowable artifacts.
argument-hint: "[archive-or-model-path] [goal]"
---

# Flowable

Use this skill for Flowable workflow artifacts, especially BPMN onboarding flows
packaged in `.bar`, `.app`, or `.zip` archives.

## Core Workflow

1. Inventory the artifact before editing. Search for `.bar`, `.app`, `.zip`,
   `.bpmn`, `.bpmn20.xml`, `.cmmn*`, `.dmn*`, `.form`, `.page`, service
   registry, action, data model, channel, and event files.
2. If the input is an archive, inspect it without unpacking over source files.
   Use [inspect-flowable-archive.mjs](scripts/inspect-flowable-archive.mjs) when
   useful.
3. Parse BPMN/CMMN/DMN/XML/JSON structurally. Do not use broad text replacement
   for semantic edits.
4. For BPMN, summarize the process graph first: actors, user tasks, forms,
   gateways, sequence flow conditions, timers, service integrations, external
   worker topics, call activities, variables, and error/fallback paths.
5. Preserve IDs, namespaces, Flowable extension attributes, and BPMN DI. If DI is
   missing or stale, use [render-bpmn.mjs](scripts/render-bpmn.mjs), which calls
   `bpmn-auto-layout` to generate missing DI and emits Mermaid, DOT, Markdown,
   and HTML inspection output.
6. Before repackaging, validate XML well-formedness, referenced IDs, called
   processes, form keys, decision references, service delegates, external worker
   topics, and archive suffixes.
7. Never deploy, delete, migrate, or mutate live Flowable runtime data unless
   the user explicitly gives target environment details and asks for that action.

## References

Read only the reference needed for the current task:

- [Model files and packaging](references/model-files-and-packaging.md): archive
  suffixes, auto-deployment folders, and Flowable app packaging.
- [BPMN reading checklist](references/bpmn-reading-checklist.md): BPMN elements
  and Flowable extension attributes to inspect.
- [APIs](references/apis.md): Java services, REST endpoints, external worker API,
  and official documentation links.
- [Visualization](references/visualization.md): VS Code extensions, local
  rendering, Mermaid/DOT alternatives, and `bpmn-auto-layout` notes.
- [Copilot and skill structure](references/copilot-and-skill-structure.md):
  GitHub Copilot Agent Skill layout and custom instruction options.

## Useful Commands

Install optional script dependencies from the skill directory:

```bash
npm install
```

Inspect a Flowable archive:

```bash
node scripts/inspect-flowable-archive.mjs path/to/app.bar
```

Summarize a BPMN model:

```bash
node scripts/summarize-bpmn.mjs path/to/process.bpmn20.xml
node scripts/summarize-bpmn.mjs path/to/process.bpmn20.xml --mermaid
node scripts/summarize-bpmn.mjs path/to/process.bpmn20.xml --dot
```

Render a BPMN inspection bundle:

```bash
node scripts/render-bpmn.mjs path/to/process.bpmn20.xml --out-dir /tmp/flowable-view
```

The HTML viewer is best for humans. Mermaid and DOT are best for quick agent
understanding and text review.

