#!/usr/bin/env node
// SessionStart hook: print project context to stdout so Claude sees it on boot.
const { logEvent } = require('./_lib');
logEvent('SessionStart', {});

const reminder = `
EuroTicket project context (auto-loaded from SessionStart hook):
- App entry: app.py at EuroTicket-1/ root, run \`python app.py\` (default Flask port 5000)
- Application factory pattern: create_app() registers station_bp, map_bp, train_bp
- DATABASE_URL and PKP_API_KEY live in .env (gitignored). Reads of .env are blocked by hook.
- iframe contract: services/map_builder.py inline JS ↔ static/js postMessage. Update both sides.
- Tooltip format parsed by frontend: "<name> (Платформ: N)"
- UI text and comments are in Ukrainian. Match existing style.
- Comments only on genuinely complex code.
`.trim();

process.stdout.write(reminder + '\n');
process.exit(0);
