# Model Files And Packaging

Flowable definitions are deployed into the Flowable database as versioned model
definitions. For BPMN, the `<process id="...">` is the process definition key.
New process instances usually start the latest deployed version; existing
instances continue on their original version unless migrated.

## Common Archive Types

- `.bar`: Flowable business archive, ZIP-compatible.
- `.zip`: used for business/app archives.
- `.app`: Enterprise app archive accepted by app deployment APIs.

Inspect archives before editing or unpacking over source files. Keep internal
paths and suffixes intact when repackaging.

## Common Model Suffixes

- BPMN: `.bpmn20.xml`, `.bpmn`
- CMMN: `.cmmn`, `.cmmn.xml`, `.cmmn11`, `.cmmn11.xml`
- DMN: `.dmn`, `.dmn.xml`, `.dmn11`, `.dmn11.xml`
- Flowable forms/pages: `.form`, `.page`
- Images: `.png`, `.jpg`, `.jpeg`, `.gif`, often used as diagram images

Enterprise app archives can also contain service registry models, document
templates, data models, actions, event/channel models, templates, pages, and
other Flowable Work/Design assets.

## Auto-Deployment Folders

Open source and Spring Boot deployments commonly scan type-specific folders such
as `processes/`, `cases/`, `dmn/`, `forms/`, and `eventregistry/`.

Flowable Enterprise app auto-deployment scans `apps/` and selected
`com/flowable/app/...` folders for `.bar`, `.zip`, and `.app` assets depending
on configuration.

## Packaging Rules For Agents

- Do not assume Java classes inside an archive are loaded by Flowable. Delegates,
  listeners, Spring beans, and custom expression functions must be on the runtime
  classpath.
- Preserve referenced form keys, decision references, called elements, signal and
  message names, and process IDs.
- Preserve BPMN DI unless intentionally regenerating layout.
- Prefer "same deployment" references in Enterprise apps when related processes,
  forms, and decisions are bundled together.

