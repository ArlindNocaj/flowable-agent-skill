---
applyTo: "**/*.bpmn,**/*.bpmn20.xml,**/*.dmn,**/*.dmn.xml,**/*.cmmn,**/*.cmmn.xml,**/*.form,**/*.page,**/*.bar,**/*.app,**/*.zip"
---

# Flowable Model Instructions

When working on Flowable artifacts, prefer structured parsing over text
substitution. Preserve model IDs, references, namespaces, extension attributes,
and existing BPMN DI layout unless the requested change explicitly requires a
new layout.

For BPMN changes, inspect user tasks, form keys, assignees/candidate groups,
service task implementations, external worker topics, gateways, sequence flow
conditions, timers, call activities, variables, and failure paths before editing.

For Flowable archives, inspect the archive contents first and identify all
included BPMN/CMMN/DMN/form/page assets before making changes or repackaging.

