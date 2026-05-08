#!/usr/bin/env node
// Debug hook: dumps the full payload Claude Code sends to hooks.
// Wired as PostToolUse matcher "*" so you see every tool's input shape.
//
// Inspect with:
//   tail -f .claude/hook-debug-log.jsonl
//   cat .claude/hook-debug-log.jsonl | jq 'select(.tool_name == "Edit")'
//   cat .claude/hook-debug-log.jsonl | jq 'select(.tool_name == "Bash") | .tool_input.command'

const fs = require('fs');
const path = require('path');

try {
  const raw = fs.readFileSync(0, 'utf8');
  const dir = path.join(__dirname, '..', '.claude');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const logPath = path.join(dir, 'hook-debug-log.jsonl');

  let line;
  try {
    const obj = JSON.parse(raw);
    line = JSON.stringify({ ts: new Date().toISOString(), ...obj }) + '\n';
  } catch {
    line = JSON.stringify({ ts: new Date().toISOString(), raw: raw.trim() }) + '\n';
  }

  fs.appendFileSync(logPath, line);
} catch (err) {
  process.stderr.write(`debug_log error: ${err.message}\n`);
}

process.exit(0);
