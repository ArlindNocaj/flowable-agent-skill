# Copilot And Skill Structure

GitHub Copilot in VS Code supports Agent Skills. A project skill is a directory
with a `SKILL.md` file in one of these locations:

```text
.github/skills/<skill-name>/SKILL.md
.claude/skills/<skill-name>/SKILL.md
.agents/skills/<skill-name>/SKILL.md
```

Personal skills can live in:

```text
~/.copilot/skills/<skill-name>/SKILL.md
~/.claude/skills/<skill-name>/SKILL.md
~/.agents/skills/<skill-name>/SKILL.md
```

The `name` frontmatter field must match the parent directory. For this skill:

```yaml
---
name: flowable
description: Work with Flowable BPMN/CMMN/DMN models...
---
```

VS Code can also use:

- `.github/copilot-instructions.md` for repository-wide custom instructions.
- `.github/instructions/*.instructions.md` for path-specific instructions with
  an `applyTo` glob.
- `.github/prompts/*.prompt.md` for reusable prompts.
- `AGENTS.md` for agent instructions shared across tools.

Copilot skills are loaded progressively: first the `name` and `description`, then
the body of `SKILL.md` when relevant, then linked resources/scripts as needed.
Keep `SKILL.md` short and reference detailed files from `references/`.

Public docs:

- [VS Code Agent Skills](https://code.visualstudio.com/docs/copilot/customization/agent-skills)
- [VS Code custom instructions](https://code.visualstudio.com/docs/copilot/customization/custom-instructions)
- [VS Code prompt files](https://code.visualstudio.com/docs/copilot/customization/prompt-files)
- [GitHub repository custom instructions](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/add-custom-instructions/add-repository-instructions)
- [Agent Skills standard](https://agentskills.io)

