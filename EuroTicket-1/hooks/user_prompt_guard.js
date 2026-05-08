#!/usr/bin/env node
// UserPromptSubmit hook: warn if the prompt contains a long token-like string
// (possible accidentally pasted secret). Doesn't block — just informs.

const { readCtx, logEvent } = require('./_lib');
const ctx = readCtx();
logEvent('UserPromptSubmit', ctx);

const prompt = ctx.prompt || '';
const tokenRe = /[A-Za-z0-9_\-]{40,}/g;
const matches = prompt.match(tokenRe) || [];

if (matches.length) {
  process.stderr.write(
    `WARNING: Your prompt contains ${matches.length} long token-like string(s). ` +
    `If any are real secrets (API keys, passwords), revoke them — they will be sent to the model.\n`
  );
}
process.exit(0);
