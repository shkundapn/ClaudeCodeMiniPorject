/**
 * Duplication checker (heavyweight version of hooks/dup_check.js).
 * Spawns a Claude Code instance to semantically review the data layer
 * and route handlers for duplicate query/util logic.
 *
 *   ANTHROPIC_API_KEY=... npm run check-duplicates
 *
 * Read-only — cannot modify files.
 */

import { query } from "@anthropic-ai/claude-code";

const prompt = `
You are auditing the EuroTicket codebase for duplicate logic.

Read these files (paths are relative to repo root):
- EuroTicket-1/app.py                          (factory + blueprint registration)
- EuroTicket-1/db_interface.py                 (RouteService query layer)
- EuroTicket-1/db_helpers.py                   (session helpers)
- EuroTicket-1/routes/station_routes.py        (station_bp)
- EuroTicket-1/routes/map_routes.py            (map_bp)
- EuroTicket-1/routes/train_routes.py          (train_bp)
- EuroTicket-1/services/map_builder.py         (Folium rendering)
- EuroTicket-1/services/train_tracker.py       (PKP API client)

For each pair of functions that compute substantially the same thing
(two queries that walk the same relationships, two helpers that parse
the same JSON shape, two route handlers that duplicate validation):

  1. Duplicate function names + file:line
  2. One-sentence diff of what each one does that's genuinely unique
  3. Recommended consolidation (which to keep, what to rename)

Skip cosmetic differences. If none, say so. Output as a Markdown checklist.
`.trim();

for await (const message of query({ prompt })) {
  if (message.type === "assistant") {
    for (const block of message.message.content) {
      if (block.type === "text") process.stdout.write(block.text);
    }
  } else if (message.type === "result") {
    process.stdout.write(`\n\n--- done (${message.duration_ms}ms, $${message.total_cost_usd?.toFixed(4)}) ---\n`);
  }
}
