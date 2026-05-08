/**
 * Pre-commit reviewer. Reads `git diff --cached` and asks Claude to flag
 * correctness, security, and EuroTicket-specific contract issues.
 *
 * Wire as a git hook:
 *   echo 'cd "$(git rev-parse --show-toplevel)" && npx --prefix EuroTicket-1/sdk tsx EuroTicket-1/sdk/review-staged.ts' \
 *     > .git/hooks/pre-commit && chmod +x .git/hooks/pre-commit
 *
 * Manual: ANTHROPIC_API_KEY=... npm run review-staged
 *
 * Exits 1 if Claude flags a blocker so the commit aborts.
 */

import { query } from "@anthropic-ai/claude-code";
import { execSync } from "child_process";

const diff = execSync("git diff --cached", { encoding: "utf8" });
if (!diff.trim()) {
  console.log("No staged changes.");
  process.exit(0);
}

const prompt = `
Review this staged diff for the EuroTicket Flask app.

Flag (with file:line) any of:
- BLOCKER: bug, race, error-handling gap, SQL injection, secret leak
- CONTRACT: change to services/map_builder.py inline JS without matching change
  in static/js (or vice versa). Tooltip format is "<name> (Платформ: N)".
- DB: query that bypasses the per-request session pattern
  (g.db_session, SessionLocal from app.config['SESSION_FACTORY'])
- SECRET: DATABASE_URL or PKP_API_KEY referenced in logs, error messages, or frontend
- BLUEPRINT: route registered outside the existing station_bp / map_bp / train_bp pattern
- STYLE: comments on trivial code, English UI strings (project is Ukrainian)

If a BLOCKER is found, end your reply with the literal token: REVIEW_FAIL
Otherwise end with: REVIEW_OK

Diff:
\`\`\`diff
${diff}
\`\`\`
`.trim();

let fullText = "";
for await (const message of query({ prompt })) {
  if (message.type === "assistant") {
    for (const block of message.message.content) {
      if (block.type === "text") {
        process.stdout.write(block.text);
        fullText += block.text;
      }
    }
  }
}

if (fullText.includes("REVIEW_FAIL")) {
  console.error("\n\nCommit aborted by pre-commit review.");
  process.exit(1);
}
process.exit(0);
