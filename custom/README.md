# Customizations (`custom/`)

Because Antigravity plugins only scan **one level deep** under `skills/<name>/SKILL.md` (and `plugin.json` ignores custom path arrays), `skills/` at the repository root is the flat generated output directory.

Keep all personal edits and translations here in `custom/` so daily upstream syncs never overwrite them:

- **`command-descriptions.zh.json`**: Chinese `description` overrides for auto-converted `addy-*` workflow command skills. Upstream prompt steps continue to auto-update while your Chinese descriptions stay intact.
- **`skills/<name>/SKILL.md`** *(optional directory)*: Drop any fully customized or extra skill folder here. `scripts/sync.mjs` merges `custom/skills/*` into top-level `skills/` on every sync (taking precedence over upstream/generated files).
