# Flowable Agent Skill

A portable Agent Skill for helping coding agents inspect, explain, visualize,
edit, validate, and package Flowable BPMN/CMMN/DMN models and Flowable app
archives.

The actual skill lives at `.github/skills/flowable`, which is the project-skill
location supported by GitHub Copilot in VS Code. The same folder can also be
installed into Codex from GitHub by pointing the installer at that path.

## What It Helps With

- Flowable onboarding flows and other BPMN processes
- `.bar`, `.app`, and `.zip` Flowable archives
- BPMN, CMMN, DMN, form, page, and related Flowable model files
- User tasks, forms, service tasks, external workers, gateways, timers, and call
  activities
- REST and Java API orientation for deployment, task handling, and runtime
  inspection
- Local BPMN visualization through Mermaid, Graphviz DOT, and an HTML viewer

## Use With GitHub Copilot In VS Code

VS Code GitHub Copilot supports Agent Skills. Project skills are stored in:

```text
.github/skills/<skill-name>/SKILL.md
```

To use this in a Flowable project, copy `.github/skills/flowable` into that
project at the same path. Copilot can then auto-load it when relevant, and it
can also be invoked as `/flowable` in chat.

This repository also includes:

- `.github/copilot-instructions.md` for repository-wide Copilot guidance.
- `.github/instructions/flowable-models.instructions.md` for Flowable model
  files.
- `.github/prompts/inspect-flowable-app.prompt.md` for a reusable inspection
  workflow.

## Use With Codex

Install the skill folder from GitHub:

```bash
python /Users/nocaj/.codex/skills/.system/skill-installer/scripts/install-skill-from-github.py \
  --repo ArlindNocaj/flowable-agent-skill \
  --path .github/skills/flowable
```

Restart Codex after installing so the skill is picked up.

## Local Tools

The skill includes optional Node.js tools. Install dependencies inside the skill
folder:

```bash
cd .github/skills/flowable
npm install
```

Inspect an archive:

```bash
npm run inspect -- path/to/app.bar
```

Summarize a BPMN model as Markdown, Mermaid, DOT, or JSON:

```bash
npm run summarize -- path/to/process.bpmn20.xml
npm run summarize -- path/to/process.bpmn20.xml --mermaid
npm run summarize -- path/to/process.bpmn20.xml --dot
```

Render a BPMN model to a small inspection bundle:

```bash
npm run render -- fixtures/holiday-request.bpmn20.xml --out-dir examples/generated
open examples/generated/holiday-request.html
```

The render command uses `bpmn-auto-layout` when BPMN DI is missing, then writes:

- `*.laid-out.bpmn20.xml`
- `*.summary.md`
- `*.mmd`
- `*.dot`
- `*.html`

The HTML viewer embeds the laid-out BPMN XML and renders it with `bpmn-js` from a
CDN, while also showing Mermaid and structured tables for quick LLM-friendly
inspection.

## Public References

- [Flowable open source docs](https://www.flowable.com/open-source/docs/)
- [Flowable engine GitHub repository](https://github.com/flowable/flowable-engine)
- [Flowable Enterprise docs](https://documentation.flowable.com/latest/)
- [Flowable REST API overview](https://documentation.flowable.com/latest/develop/core-swagger)
- [BPMN auto layout](https://github.com/bpmn-io/bpmn-auto-layout)
- [VS Code Agent Skills docs](https://code.visualstudio.com/docs/copilot/customization/agent-skills)
- [GitHub Copilot repository custom instructions](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/add-custom-instructions/add-repository-instructions)
