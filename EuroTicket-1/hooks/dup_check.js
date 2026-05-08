#!/usr/bin/env node
// PostToolUse hook: lightweight duplication check on critical modules.
// When watched files are edited, scan for new `def NAME(` lines
// (compared against git HEAD) and warn if a function with the same name
// already exists elsewhere in the project.

const { execSync } = require('child_process');
const path = require('path');
const { readCtx, logEvent } = require('./_lib');

const WATCHED = [
  'app.py',
  'db_interface.py',
  'db_helpers.py',
  'graph_fill.py',
  'map_routes.py',
  'station_routes.py',
  'train_routes.py',
  'map_builder.py',
  'train_tracker.py',
];

const ctx = readCtx();
logEvent('PostToolUse:dupcheck', ctx);

const fp = ctx.tool_input?.file_path || '';
const base = path.basename(fp);
if (!WATCHED.includes(base)) process.exit(0);

let newDefs = [];
try {
  const diff = execSync(`git diff HEAD -- "${fp}"`, { stdio: 'pipe' }).toString();
  const re = /^\+\s*def\s+([a-zA-Z_]\w*)\s*\(/gm;
  let m;
  while ((m = re.exec(diff)) !== null) newDefs.push(m[1]);
} catch {
  process.exit(0);
}

if (newDefs.length === 0) process.exit(0);

let warnings = [];
for (const name of newDefs) {
  try {
    const grep = execSync(`git grep -l "def ${name}(" -- "*.py"`, { stdio: 'pipe' })
      .toString().trim().split('\n').filter(Boolean);
    const others = grep.filter(g => path.basename(g) !== base);
    if (others.length > 0) {
      warnings.push(`  - def ${name}() also defined in: ${others.join(', ')}`);
    }
  } catch {}
}

if (warnings.length) {
  process.stderr.write(
    `Possible duplication in ${base}. New functions also exist elsewhere:\n` +
    warnings.join('\n') + '\n' +
    `Consider reusing the existing implementation instead of redefining.\n`
  );
}
process.exit(0);
