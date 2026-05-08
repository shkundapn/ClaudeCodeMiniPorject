/**
 * Generate (or refresh) docs/API.md from the Flask routes in EuroTicket-1/routes/.
 *
 *   ANTHROPIC_API_KEY=... npm run document-routes
 *
 * Needs Edit + Write to overwrite docs/API.md.
 */

import { query } from "@anthropic-ai/claude-code";

const prompt = `
Read every Python file in EuroTicket-1/routes/ (station_routes.py,
map_routes.py, train_routes.py). For every Flask route (functions
decorated with @bp.route or @blueprint.route), produce a Markdown
reference at EuroTicket-1/docs/API.md with this shape:

  ## GET /api/path
  **Blueprint:** station_bp / map_bp / train_bp
  **Query params:** name (str, required) — description
  **Response:** JSON shape, briefly
  **Errors:** non-2xx cases
  **Source:** routes/<file>.py:LINE

Order routes by blueprint, then as they appear in the file. Mention
caching where present. Keep descriptions in English (developer docs,
not user-facing UI).

If EuroTicket-1/docs/API.md already exists, OVERWRITE it. Create the
docs/ folder if needed.
`.trim();

for await (const message of query({
  prompt,
  options: {
    allowedTools: ["Read", "Write", "Edit"],
  },
})) {
  if (message.type === "assistant") {
    for (const block of message.message.content) {
      if (block.type === "text") process.stdout.write(block.text);
    }
  } else if (message.type === "result") {
    process.stdout.write(`\n\n--- done in ${message.duration_ms}ms ---\n`);
  }
}
