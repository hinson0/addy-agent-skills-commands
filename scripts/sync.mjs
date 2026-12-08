#!/usr/bin/env node

import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const UPSTREAM_REPO_URL = 'https://github.com/addyosmani/agent-skills.git';
const UPSTREAM_HOMEPAGE = 'https://github.com/addyosmani/agent-skills';
const COMMAND_PREFIX = 'addy-';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const options = {
    upstreamDir: null,
    noBump: false,
    dryRun: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--upstream-dir') {
      const value = argv[i + 1];
      if (!value) {
        throw new Error('--upstream-dir requires a directory path');
      }
      options.upstreamDir = path.resolve(value);
      i += 1;
    } else if (arg === '--no-bump') {
      options.noBump = true;
    } else if (arg === '--dry-run') {
      options.dryRun = true;
    } else if (arg === '-h' || arg === '--help') {
      console.log(
        'Usage: node scripts/sync.mjs [--upstream-dir <path>] [--no-bump] [--dry-run]',
      );
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return options;
}

function unquoteYamlScalar(raw) {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    const inner = trimmed.slice(1, -1);
    return trimmed.startsWith('"')
      ? inner.replace(/\\"/g, '"').replace(/\\\\/g, '\\')
      : inner.replace(/''/g, "'");
  }
  return trimmed;
}

function splitFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n([\s\S]*))?$/);
  if (!match) {
    return { hasFrontmatter: false, rawYaml: '', body: markdown };
  }
  return {
    hasFrontmatter: true,
    rawYaml: match[1],
    body: match[2] ?? '',
  };
}

function parseSimpleYamlField(rawYaml, fieldName) {
  const lines = rawYaml.split(/\r?\n/);
  const keyPrefix = `${fieldName}:`;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.startsWith(keyPrefix)) continue;

    const rest = line.slice(keyPrefix.length).trim();
    if (rest === '>' || rest === '>-' || rest === '|' || rest === '|-') {
      const blockLines = [];
      let indent = null;
      for (let j = i + 1; j < lines.length; j += 1) {
        const nextLine = lines[j];
        if (nextLine.trim() === '') {
          blockLines.push('');
          continue;
        }
        const leadingMatch = nextLine.match(/^([ \t]+)/);
        if (!leadingMatch) break;
        if (indent === null) indent = leadingMatch[1].length;
        blockLines.push(nextLine.slice(Math.min(indent, nextLine.length)));
      }
      return rest.startsWith('>')
        ? blockLines.join(' ').replace(/\s+/g, ' ').trim()
        : blockLines.join('\n').trim();
    }

    return unquoteYamlScalar(rest);
  }

  return '';
}

function replaceOrInsertYamlField(rawYaml, fieldName, formattedValue) {
  const lines = rawYaml ? rawYaml.split(/\r?\n/) : [];
  const keyPrefix = `${fieldName}:`;
  const output = [];
  let replaced = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!replaced && line.startsWith(keyPrefix)) {
      output.push(`${fieldName}: ${formattedValue}`);
      replaced = true;
      const rest = line.slice(keyPrefix.length).trim();
      if (rest === '>' || rest === '>-' || rest === '|' || rest === '|-') {
        while (i + 1 < lines.length) {
          const next = lines[i + 1];
          if (next.trim() !== '' && !/^[ \t]+/.test(next)) break;
          i += 1;
        }
      }
    } else {
      output.push(line);
    }
  }

  if (!replaced) {
    output.push(`${fieldName}: ${formattedValue}`);
  }

  return output.join('\n');
}

function deriveFallbackDescription(body, skillName) {
  const lines = body
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#') && !line.startsWith('```'));
  if (lines.length === 0) {
    return `Antigravity skill ${skillName} from addyosmani/agent-skills.`;
  }
  return lines[0].slice(0, 200);
}

function normalizeSkillMarkdown(rawMarkdown, skillName) {
  const { hasFrontmatter, rawYaml, body } = splitFrontmatter(rawMarkdown);
  let yaml = rawYaml;
  let changed = false;

  if (!hasFrontmatter) {
    const fallbackDesc = deriveFallbackDescription(body, skillName);
    const normalized = `---\nname: ${skillName}\ndescription: ${JSON.stringify(fallbackDesc)}\n---\n\n${body.replace(/^\r?\n+/, '')}`;
    return { content: normalized, description: fallbackDesc, repaired: true };
  }

  const existingName = parseSimpleYamlField(yaml, 'name');
  let existingDesc = parseSimpleYamlField(yaml, 'description');

  if (existingName !== skillName) {
    yaml = replaceOrInsertYamlField(yaml, 'name', skillName);
    changed = true;
  }

  if (!existingDesc) {
    existingDesc = deriveFallbackDescription(body, skillName);
    yaml = replaceOrInsertYamlField(yaml, 'description', JSON.stringify(existingDesc));
    changed = true;
  }

  if (!changed) {
    return { content: rawMarkdown, description: existingDesc, repaired: false };
  }

  return {
    content: `---\n${yaml}\n---\n${body}`,
    description: existingDesc,
    repaired: true,
  };
}

/**
 * Parse the simple `description = "..."` and `prompt = """..."""` fields used by
 * upstream `commands/*.toml` without pulling in third-party npm dependencies.
 */
function parseCommandToml(rawToml, filename) {
  const descMatch = rawToml.match(/^description\s*=\s*("(?:[^"\\]|\\.)*")\s*$/m);
  if (!descMatch) {
    throw new Error(`Missing or invalid description in ${filename}`);
  }
  const description = JSON.parse(descMatch[1]);

  let prompt = null;
  const multiMatch = rawToml.match(/^prompt\s*=\s*"""(?:\r?\n)?([\s\S]*?)"""\s*$/m);
  if (multiMatch) {
    prompt = multiMatch[1];
  } else {
    const singleMatch = rawToml.match(/^prompt\s*=\s*("(?:[^"\\]|\\.)*")\s*$/m);
    if (singleMatch) {
      prompt = JSON.parse(singleMatch[1]);
    }
  }

  if (prompt === null) {
    throw new Error(`Missing or invalid prompt in ${filename}`);
  }

  return { description: description.trim(), prompt: prompt.trim() };
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Adapt upstream Claude/Gemini CLI command prompt text to Antigravity SKILL.md:
 * - Rewrite `/spec`, `/build`, `/ship`, etc. -> `/addy-<name>`
 * - Replace `$ARGUMENTS` placeholder with natural language
 * - Replace Claude CLI-specific subagent note with Antigravity `invoke_subagent` wording
 */
function adaptCommandPromptForAgy(prompt, allCommandStems) {
  let adapted = prompt.replace(/\r\n/g, '\n');

  adapted = adapted.replace(
    /^\$ARGUMENTS$/gm,
    'Follow any sub-command or arguments provided by the user.',
  );

  // Rewrite slash command references like `/build`, `/spec`, `/constraints check`,
  // without touching file paths (`docs/spec/...`) or URLs (`https://...`).
  const sortedStems = [...allCommandStems].sort((a, b) => b.length - a.length);
  if (sortedStems.length > 0) {
    const alternation = sortedStems.map(escapeRegExp).join('|');
    const slashRe = new RegExp(
      `(^|[\\s\`(\\[{"'—–-])/(${alternation})(?![a-zA-Z0-9_-])`,
      'gm',
    );
    adapted = adapted.replace(slashRe, `$1/${COMMAND_PREFIX}$2`);
  }

  // Adapt CLI-specific subagent tool wording for Antigravity while preserving behavior.
  adapted = adapted.replace(
    /The CLI exposes each custom subagent in `agents\/` as a tool with the same name — so `code-reviewer\.md` becomes a `code-reviewer` tool the main agent can call, and `@code-reviewer` works as an explicit invocation in the prompt\./g,
    'Invoke each bundled subagent in `agents/` using `invoke_subagent` with the matching `TypeName` (`code-reviewer`, `security-auditor`, `test-engineer`).',
  );
  adapted = adapted.replace(
    /\(the CLI exposes each custom subagent in `agents\/` as a tool with the same name\)/g,
    '(via `invoke_subagent` with the matching `TypeName`)',
  );
  adapted = adapted.replace(
    /Dispatch each persona by tool name:/g,
    'Dispatch each persona subagent by `TypeName`:',
  );

  return adapted;
}

function buildCommandSkillMarkdown(skillName, description, adaptedPrompt) {
  return [
    '---',
    `name: ${skillName}`,
    `description: ${JSON.stringify(description)}`,
    'disable-model-invocation: true',
    '---',
    '',
    adaptedPrompt,
    '',
  ].join('\n');
}

function copyDirectoryFiltered(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === '.DS_Store' || entry.name === '.git') continue;
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirectoryFiltered(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    } else if (entry.isSymbolicLink()) {
      const realPath = fs.realpathSync(srcPath);
      const stat = fs.statSync(realPath);
      if (stat.isDirectory()) {
        copyDirectoryFiltered(realPath, destPath);
      } else if (stat.isFile()) {
        fs.copyFileSync(realPath, destPath);
      }
    }
  }
}

function collectFilesSorted(rootDir, currentDir = rootDir, result = []) {
  if (!fs.existsSync(currentDir)) return result;
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));

  for (const entry of entries) {
    if (entry.name === '.DS_Store' || entry.name === '.git') continue;
    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      collectFilesSorted(rootDir, fullPath, result);
    } else if (entry.isFile()) {
      const relPosix = path.relative(rootDir, fullPath).split(path.sep).join('/');
      result.push({ relPosix, fullPath });
    }
  }
  return result;
}

function computeContentFingerprint(rootDir) {
  const hash = createHash('sha256');
  for (const dirName of ['skills', 'agents', 'references']) {
    const dirPath = path.join(rootDir, dirName);
    for (const file of collectFilesSorted(dirPath)) {
      hash.update(`${dirName}:${file.relPosix}\0`);
      hash.update(fs.readFileSync(file.fullPath));
      hash.update('\0');
    }
  }
  const licensePath = path.join(rootDir, 'LICENSE');
  if (fs.existsSync(licensePath)) {
    hash.update('file:LICENSE\0');
    hash.update(fs.readFileSync(licensePath));
    hash.update('\0');
  }
  return hash.digest('hex');
}

function escapeMarkdownTableCell(text) {
  return String(text ?? '')
    .replace(/\r?\n+/g, ' ')
    .replace(/\|/g, '\\|')
    .trim();
}

function replaceMarkedSection(content, startMarker, endMarker, replacement) {
  const startIdx = content.indexOf(startMarker);
  const endIdx = content.indexOf(endMarker);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error(`README.md is missing valid ${startMarker} / ${endMarker} markers`);
  }
  return (
    content.slice(0, startIdx + startMarker.length) +
    '\n' +
    replacement +
    '\n' +
    content.slice(endIdx)
  );
}

function updateReadmeTables(readmePath, commandsMeta, skillsMeta, agentsMeta) {
  let content = fs.readFileSync(readmePath, 'utf8');

  const commandsTable = [
    '| Command Skill | Upstream Command | Description |',
    '| :--- | :--- | :--- |',
    ...commandsMeta.map(
      (item) =>
        `| \`/${item.name}\` | \`${item.sourcePath}\` | ${escapeMarkdownTableCell(item.description)} |`,
    ),
  ].join('\n');

  const skillsTable = [
    '| Skill | Description |',
    '| :--- | :--- |',
    ...skillsMeta.map(
      (item) => `| \`${item.name}\` | ${escapeMarkdownTableCell(item.description)} |`,
    ),
  ].join('\n');

  const agentsTable = [
    '| Subagent | Description |',
    '| :--- | :--- |',
    ...agentsMeta.map(
      (item) => `| \`${item.name}\` | ${escapeMarkdownTableCell(item.description)} |`,
    ),
  ].join('\n');

  content = replaceMarkedSection(content, '<!-- COMMANDS:START -->', '<!-- COMMANDS:END -->', commandsTable);
  content = replaceMarkedSection(content, '<!-- SKILLS:START -->', '<!-- SKILLS:END -->', skillsTable);
  content = replaceMarkedSection(content, '<!-- AGENTS:START -->', '<!-- AGENTS:END -->', agentsTable);

  fs.writeFileSync(readmePath, content, 'utf8');
}

function getGitHeadCommit(dir) {
  try {
    return execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return null;
  }
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const tempDirsToClean = [];

  try {
    let upstreamRoot = options.upstreamDir;
    if (!upstreamRoot) {
      const cloneDir = fs.mkdtempSync(path.join(os.tmpdir(), 'addy-agent-skills-'));
      tempDirsToClean.push(cloneDir);
      console.log(`Cloning ${UPSTREAM_REPO_URL} into ${cloneDir}...`);
      execFileSync(
        'git',
        ['clone', '--depth', '1', UPSTREAM_REPO_URL, cloneDir],
        { stdio: 'inherit' },
      );
      upstreamRoot = cloneDir;
    }

    const upstreamManifestPath = path.join(upstreamRoot, 'plugin.json');
    if (!fs.existsSync(upstreamManifestPath)) {
      throw new Error(`Upstream manifest not found: ${upstreamManifestPath}`);
    }

    const upstreamManifest = JSON.parse(fs.readFileSync(upstreamManifestPath, 'utf8'));
    const upstreamVersion = upstreamManifest.version;
    if (typeof upstreamVersion !== 'string' || !/^\d+\.\d+\.\d+$/.test(upstreamVersion)) {
      throw new Error(`Invalid version in upstream plugin.json: ${String(upstreamVersion)}`);
    }

    const stagingRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'addy-agy-stage-'));
    tempDirsToClean.push(stagingRoot);
    const stagedSkillsDir = path.join(stagingRoot, 'skills');
    const stagedAgentsDir = path.join(stagingRoot, 'agents');
    const stagedRefsDir = path.join(stagingRoot, 'references');
    fs.mkdirSync(stagedSkillsDir, { recursive: true });

    const seenSkillNames = new Map();
    const coreSkillsMeta = [];
    const commandSkillsMeta = [];
    const agentsMeta = [];

    // 1. Sync upstream core skills (`skills/*`)
    const upstreamSkillsDir = path.join(upstreamRoot, 'skills');
    if (!fs.existsSync(upstreamSkillsDir)) {
      throw new Error(`Upstream skills directory not found: ${upstreamSkillsDir}`);
    }

    const skillEntries = fs
      .readdirSync(upstreamSkillsDir, { withFileTypes: true })
      .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
      .sort((a, b) => a.name.localeCompare(b.name));

    for (const entry of skillEntries) {
      const skillName = entry.name;
      const srcDir = path.join(upstreamSkillsDir, skillName);
      const skillMdSrc = path.join(srcDir, 'SKILL.md');
      if (!fs.existsSync(skillMdSrc)) {
        throw new Error(`Missing SKILL.md in upstream skill: skills/${skillName}`);
      }

      const relSource = `skills/${skillName}`;
      seenSkillNames.set(skillName, relSource);

      const destDir = path.join(stagedSkillsDir, skillName);
      copyDirectoryFiltered(srcDir, destDir);

      const stagedSkillMdPath = path.join(destDir, 'SKILL.md');
      const normalized = normalizeSkillMarkdown(fs.readFileSync(stagedSkillMdPath, 'utf8'), skillName);
      if (normalized.repaired) {
        console.warn(`Normalized SKILL.md frontmatter for "${skillName}"`);
        fs.writeFileSync(stagedSkillMdPath, normalized.content, 'utf8');
      }

      coreSkillsMeta.push({
        name: skillName,
        kind: 'skill',
        sourcePath: relSource,
        description: normalized.description,
      });
    }

    const commandDescriptionsPath = path.join(REPO_ROOT, 'custom', 'command-descriptions.zh.json');
    const customCommandDescriptions = fs.existsSync(commandDescriptionsPath)
      ? JSON.parse(fs.readFileSync(commandDescriptionsPath, 'utf8'))
      : {};

    // 2. Convert upstream `commands/*.toml` -> `skills/addy-<stem>/SKILL.md`
    const upstreamCommandsDir = path.join(upstreamRoot, 'commands');
    if (fs.existsSync(upstreamCommandsDir)) {
      const tomlFiles = fs
        .readdirSync(upstreamCommandsDir, { withFileTypes: true })
        .filter((e) => e.isFile() && e.name.endsWith('.toml'))
        .map((e) => e.name)
        .sort((a, b) => a.localeCompare(b));

      const allCommandStems = tomlFiles.map((file) => path.basename(file, '.toml'));

      for (const file of tomlFiles) {
        const stem = path.basename(file, '.toml');
        const skillName = `${COMMAND_PREFIX}${stem}`;
        const relSource = `commands/${file}`;

        if (seenSkillNames.has(skillName)) {
          throw new Error(
            `Skill name collision "${skillName}" between "${seenSkillNames.get(skillName)}" and "${relSource}"`,
          );
        }
        seenSkillNames.set(skillName, relSource);

        const rawToml = fs.readFileSync(path.join(upstreamCommandsDir, file), 'utf8');
        const { description: upstreamDesc, prompt } = parseCommandToml(rawToml, relSource);
        const description =
          typeof customCommandDescriptions[skillName] === 'string' &&
          customCommandDescriptions[skillName].trim()
            ? customCommandDescriptions[skillName].trim()
            : upstreamDesc;
        const adaptedPrompt = adaptCommandPromptForAgy(prompt, allCommandStems);
        const skillMarkdown = buildCommandSkillMarkdown(skillName, description, adaptedPrompt);

        const destDir = path.join(stagedSkillsDir, skillName);
        fs.mkdirSync(destDir, { recursive: true });
        fs.writeFileSync(path.join(destDir, 'SKILL.md'), skillMarkdown, 'utf8');

        commandSkillsMeta.push({
          name: skillName,
          kind: 'command',
          sourcePath: relSource,
          description,
        });
      }
    }

    // 2b. Overlay any user-maintained skills from `custom/skills/*`
    const customSkillsDir = path.join(REPO_ROOT, 'custom', 'skills');
    if (fs.existsSync(customSkillsDir)) {
      const customEntries = fs
        .readdirSync(customSkillsDir, { withFileTypes: true })
        .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
        .sort((a, b) => a.name.localeCompare(b.name));

      for (const entry of customEntries) {
        const skillName = entry.name;
        const srcDir = path.join(customSkillsDir, skillName);
        if (!fs.existsSync(path.join(srcDir, 'SKILL.md'))) {
          throw new Error(`Missing SKILL.md in custom skill: custom/skills/${skillName}`);
        }
        const destDir = path.join(stagedSkillsDir, skillName);
        fs.rmSync(destDir, { recursive: true, force: true });
        copyDirectoryFiltered(srcDir, destDir);

        const stagedSkillMdPath = path.join(destDir, 'SKILL.md');
        const normalized = normalizeSkillMarkdown(
          fs.readFileSync(stagedSkillMdPath, 'utf8'),
          skillName,
        );
        if (normalized.repaired) {
          fs.writeFileSync(stagedSkillMdPath, normalized.content, 'utf8');
        }

        const existingCmd = commandSkillsMeta.find((item) => item.name === skillName);
        const existingCore = coreSkillsMeta.find((item) => item.name === skillName);
        if (existingCmd) {
          existingCmd.description = normalized.description;
          existingCmd.sourcePath = `custom/skills/${skillName}`;
        } else if (existingCore) {
          existingCore.description = normalized.description;
          existingCore.sourcePath = `custom/skills/${skillName}`;
        } else {
          commandSkillsMeta.push({
            name: skillName,
            kind: 'custom',
            sourcePath: `custom/skills/${skillName}`,
            description: normalized.description,
          });
        }
      }
      commandSkillsMeta.sort((a, b) => a.name.localeCompare(b.name));
    }

    // 3. Sync upstream specialist subagents (`agents/*.md`)
    const upstreamAgentsDir = path.join(upstreamRoot, 'agents');
    if (fs.existsSync(upstreamAgentsDir)) {
      copyDirectoryFiltered(upstreamAgentsDir, stagedAgentsDir);
      const agentFiles = fs
        .readdirSync(stagedAgentsDir, { withFileTypes: true })
        .filter((e) => e.isFile() && e.name.endsWith('.md'))
        .map((e) => e.name)
        .sort((a, b) => a.localeCompare(b));

      for (const file of agentFiles) {
        const raw = fs.readFileSync(path.join(stagedAgentsDir, file), 'utf8');
        const { rawYaml } = splitFrontmatter(raw);
        const name = parseSimpleYamlField(rawYaml, 'name') || path.basename(file, '.md');
        const description = parseSimpleYamlField(rawYaml, 'description') || `Subagent ${name}`;
        agentsMeta.push({ name, sourcePath: `agents/${file}`, description });
      }
    }

    // 4. Sync upstream shared references (`references/*`) and `LICENSE`
    const upstreamRefsDir = path.join(upstreamRoot, 'references');
    if (fs.existsSync(upstreamRefsDir)) {
      copyDirectoryFiltered(upstreamRefsDir, stagedRefsDir);
    }

    const upstreamLicense = path.join(upstreamRoot, 'LICENSE');
    const stagedLicense = path.join(stagingRoot, 'LICENSE');
    if (fs.existsSync(upstreamLicense)) {
      fs.copyFileSync(upstreamLicense, stagedLicense);
    }

    const pluginJsonPath = path.join(REPO_ROOT, 'plugin.json');
    const pluginJson = JSON.parse(fs.readFileSync(pluginJsonPath, 'utf8'));
    const syncStatePath = path.join(REPO_ROOT, 'scripts', 'sync-state.json');

    const versionChanged = !options.noBump && pluginJson.version !== upstreamVersion;
    const prevFingerprint = computeContentFingerprint(REPO_ROOT);
    const nextFingerprint = computeContentFingerprint(stagingRoot);

    if (!versionChanged && prevFingerprint === nextFingerprint && fs.existsSync(syncStatePath)) {
      console.log('No changes detected.');
      return;
    }

    const allSkillsMeta = [...commandSkillsMeta, ...coreSkillsMeta].sort((a, b) =>
      a.name.localeCompare(b.name),
    );

    if (options.dryRun) {
      console.log(
        `[dry-run] Would sync ${coreSkillsMeta.length} core skills, ${commandSkillsMeta.length} command skills, and ${agentsMeta.length} subagents at v${upstreamVersion}.`,
      );
      return;
    }

    // Replace synced directories cleanly
    for (const dirName of ['skills', 'agents', 'references']) {
      const targetDir = path.join(REPO_ROOT, dirName);
      const stagedDir = path.join(stagingRoot, dirName);
      fs.rmSync(targetDir, { recursive: true, force: true });
      if (fs.existsSync(stagedDir)) {
        copyDirectoryFiltered(stagedDir, targetDir);
      }
    }

    if (fs.existsSync(stagedLicense)) {
      fs.copyFileSync(stagedLicense, path.join(REPO_ROOT, 'LICENSE'));
    }

    if (versionChanged) {
      pluginJson.version = upstreamVersion;
      fs.writeFileSync(pluginJsonPath, `${JSON.stringify(pluginJson, null, 2)}\n`, 'utf8');
    }

    const syncState = {
      upstreamRepo: UPSTREAM_HOMEPAGE,
      upstreamVersion,
      upstreamCommit: getGitHeadCommit(upstreamRoot),
      commandSkillCount: commandSkillsMeta.length,
      coreSkillCount: coreSkillsMeta.length,
      totalSkillCount: allSkillsMeta.length,
      agentCount: agentsMeta.length,
      commands: commandSkillsMeta,
      skills: coreSkillsMeta,
      agents: agentsMeta,
    };
    fs.writeFileSync(syncStatePath, `${JSON.stringify(syncState, null, 2)}\n`, 'utf8');

    updateReadmeTables(
      path.join(REPO_ROOT, 'README.md'),
      commandSkillsMeta,
      coreSkillsMeta,
      agentsMeta,
    );

    console.log(
      `Synced ${coreSkillsMeta.length} core skills + ${commandSkillsMeta.length} command skills + ${agentsMeta.length} subagents at v${pluginJson.version}.`,
    );
  } finally {
    for (const dir of tempDirsToClean) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
}

main();
