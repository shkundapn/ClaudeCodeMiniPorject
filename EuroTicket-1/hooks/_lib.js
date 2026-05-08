// Shared helpers for hooks.
const fs = require('fs');
const path = require('path');

function readCtx() {
  try {
    const raw = fs.readFileSync(0, 'utf8').trim();
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

function logEvent(eventName, ctx, extra = {}) {
  try {
    const dir = path.join(__dirname, '..', '.claude');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const line = JSON.stringify({
      ts: new Date().toISOString(),
      event: eventName,
      tool: ctx.tool_name,
      input: ctx.tool_input,
      ...extra,
    }) + '\n';
    fs.appendFileSync(path.join(dir, 'hooks.log'), line);
  } catch {}
}

module.exports = { readCtx, logEvent };
