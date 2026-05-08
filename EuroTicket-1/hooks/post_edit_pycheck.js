#!/usr/bin/env node
// PostToolUse hook: after Write/Edit/MultiEdit on .py files, run syntax + lint checks.
// - py_compile failure  → exit 2 (block, Claude must fix)
// - pyflakes warnings   → exit 0 with stderr (fed back to Claude as info)

const { execFileSync } = require('child_process');
const path = require('path');
const { readCtx, logEvent } = require('./_lib');

const ctx = readCtx();
logEvent('PostToolUse:pycheck', ctx);

const fp = ctx.tool_input?.file_path || '';
if (!fp.endsWith('.py')) process.exit(0);

const py = process.platform === 'win32' ? 'python' : 'python3';

try {
  execFileSync(py, ['-m', 'py_compile', fp], { stdio: 'pipe' });
} catch (e) {
  process.stderr.write(
    `SYNTAX ERROR in ${path.basename(fp)}:\n${e.stderr?.toString() || e.message}\n` +
    `Fix the syntax error before continuing.\n`
  );
  process.exit(2);
}

try {
  const out = execFileSync(py, ['-m', 'pyflakes', fp], { stdio: 'pipe' }).toString();
  if (out.trim()) process.stderr.write(`pyflakes warnings in ${path.basename(fp)}:\n${out}`);
} catch (e) {
  const out = (e.stdout?.toString() || '') + (e.stderr?.toString() || '');
  if (out.trim() && !/No module named pyflakes/i.test(out)) {
    process.stderr.write(`pyflakes warnings in ${path.basename(fp)}:\n${out}`);
  }
}

process.exit(0);
