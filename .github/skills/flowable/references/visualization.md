# Visualization

## VS Code Options

Useful extensions for opening BPMN files:

- `TomaszRup.bpmn-designer-vscode`: BPMN Designer ported from Flowable Eclipse
  Designer. Good Flowable-specific option. Supports `.bpmn`, `.bpmn2`, and
  `.bpmn20.xml`, validation, SVG export, and Flowable/Activiti attributes.
- `bpmn-io.vs-code-bpmn-io`: BPMN viewer/editor based on the bpmn.io stack.
- `redhat.vscode-extension-bpmn-editor`: BPMN editor from the Red Hat tooling
  ecosystem.
- `open-bpmn.open-bpmn-vscode-extension`: Open BPMN viewer/editor.
- `kkn-tools.bpmn-file-navigator`: navigation aid for BPMN files.

## Local Rendering Strategy

Use [render-bpmn.mjs](../scripts/render-bpmn.mjs) to create an inspection bundle:

```bash
node scripts/render-bpmn.mjs process.bpmn20.xml --out-dir /tmp/flowable-view
```

The script:

1. Parses the BPMN.
2. Calls `bpmn-auto-layout` if BPMN DI is missing or `--force-layout` is passed.
3. Writes a laid-out BPMN XML file.
4. Writes Mermaid and Graphviz DOT text.
5. Writes Markdown summary tables.
6. Writes an HTML viewer that embeds the laid-out BPMN XML.

The HTML viewer uses CDN-loaded `bpmn-js` and Mermaid for browser rendering. If
network access is unavailable, the Mermaid/DOT/Markdown files still give a
reviewable text representation.

## bpmn-auto-layout Notes

`bpmn-auto-layout` is published by bpmn.io. It generates missing BPMN DI
information and exports `layoutProcess`:

```js
import { layoutProcess } from "bpmn-auto-layout";

const laidOutXml = await layoutProcess(xml);
```

It is useful when an LLM or upstream system created valid BPMN XML without
diagram coordinates. For reliable edge generation, keep `incoming` and
`outgoing` child references on flow nodes in sync with `sequenceFlow`
`sourceRef` and `targetRef`. It should not be treated as a semantic validator.
Run a Flowable parser, modeler validation, or deployment test when semantic
confidence matters.

## LLM-Friendly Alternatives

When full BPMN rendering is too heavy, generate one or more text views:

- Mermaid `flowchart TD`: easiest to read in Markdown tools.
- Graphviz DOT: good for larger process graphs and layout engines.
- Structured Markdown/JSON: best for task/forms/integration inventories.
- Simple SVG/HTML generated from the process graph: useful for review loops
  where the exact BPMN notation is less important than understanding the flow.
