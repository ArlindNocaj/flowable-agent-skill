# Repository Instructions

This repository packages a portable Agent Skill for Flowable workflow work. The
skill source is `.github/skills/flowable`; keep that folder self-contained so it
can be copied into another repository or installed by tools that accept a GitHub
repo path.

When changing the skill:

- Keep `.github/skills/flowable/SKILL.md` concise and procedural.
- Put detailed Flowable facts in `.github/skills/flowable/references/`.
- Put reusable deterministic logic in `.github/skills/flowable/scripts/`.
- Do not duplicate the skill in another folder unless a consumer explicitly
  requires a second path.
- Preserve the skill folder name `flowable`; VS Code requires it to match the
  `name: flowable` frontmatter field.

Validation:

```bash
cd .github/skills/flowable
npm install
npm test
```

The tests render `fixtures/holiday-request.bpmn20.xml` through
`bpmn-auto-layout` and verify that the generated BPMN contains BPMN DI.

