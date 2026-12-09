# Addy Agent Skills Commands (`agy`)

A lightweight, standalone [Google Antigravity (`agy`)](https://antigravity.google) companion plugin that provides the 10 `/addy-*` workflow slash-command skills to pair directly with [`addyosmani/agent-skills`](https://github.com/addyosmani/agent-skills).

> **Why two plugins?**
> Installing [`addyosmani/agent-skills`](https://github.com/addyosmani/agent-skills) directly in Antigravity loads all 26 core engineering skills and 5 specialist subagents natively, while skipping `commands/*.toml` (because native repositories with a root `plugin.json` bypass extension command staging). This static companion plugin supplies only those 10 workflow commands—namespaced as `/addy-*` with `disable-model-invocation: true`—without duplicating upstream skills or running scheduled sync jobs.
>
> **Upstream Credit**: Adapted from [Addy Osmani's `addyosmani/agent-skills`](https://github.com/addyosmani/agent-skills) under the MIT License.

## Install

Install the upstream core plugin and this companion commands plugin side by side:

```bash
agy plugin install https://github.com/addyosmani/agent-skills
agy plugin install https://github.com/hinson0/addy-agent-skills-commands
```

Verify both plugins are active:

```bash
agy plugin list
```

## Included Workflow Commands (`addy-*`)

| Slash Command | Upstream Source | Description |
| :--- | :--- | :--- |
| `/addy-a11y` | `commands/a11y.toml` | Run an accessibility audit via the `accessibility-auditor` persona |
| `/addy-build` | `commands/build.toml` | Implement tasks incrementally — build, test, verify, commit. Add `auto` to run the whole plan in one approved pass |
| `/addy-code-simplify` | `commands/code-simplify.toml` | Simplify code for clarity and maintainability without changing behavior |
| `/addy-constraints` | `commands/constraints.toml` | Define and enforce this project's quality bar — interview, sane defaults, `CONSTRAINTS.md` |
| `/addy-planning` | `commands/planning.toml` | Break work into small verifiable tasks with acceptance criteria and dependency ordering |
| `/addy-review` | `commands/review.toml` | Conduct a five-axis code review — correctness, readability, architecture, security, performance |
| `/addy-ship` | `commands/ship.toml` | Run the pre-launch checklist via parallel fan-out to specialist personas, then synthesize a go/no-go decision |
| `/addy-spec` | `commands/spec.toml` | Start spec-driven development — write a structured specification before writing code |
| `/addy-test` | `commands/test.toml` | Run TDD workflow — write failing tests, implement, verify. For bugs, use the Prove-It pattern |
| `/addy-webperf` | `commands/webperf.toml` | Run a web performance audit via the `web-performance-auditor` persona |
