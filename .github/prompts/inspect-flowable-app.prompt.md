---
agent: agent
description: Inspect and explain a Flowable app archive or BPMN process.
---

Inspect the Flowable artifact I attach or name. Use the `flowable` skill if it
is available.

Report:

- archive contents and model types
- process/case/decision IDs and names
- onboarding actors and human tasks
- forms/pages and their bindings
- gateways, conditions, default paths, timers, and error paths
- service integrations, external worker topics, Java delegates, expressions, and
  call activities
- variables and cross-model dependencies
- suggested validation steps before deployment

If a BPMN model is present, generate a Mermaid or DOT graph and, when practical,
an HTML inspection bundle.

