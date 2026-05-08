# SDK scripts

Programmatic Claude Code automations for EuroTicket. Each script spawns a Claude Code instance with the minimum tools needed.

## Setup (once)

```bash
cd EuroTicket-1/sdk
npm install
export ANTHROPIC_API_KEY=sk-ant-...
```

## Scripts

| Script | What it does | Tools | Cost-ish |
|---|---|---|---|
| `npm run check-duplicates` | Audits routes/, services/, db_interface.py for duplicated query/util logic. Read-only. | Read, Grep | low |
| `npm run review-staged` | Reads `git diff --cached`, flags blockers per project rules (iframe contract, secret leaks, Blueprint pattern, Ukrainian UI). Exits 1 on `REVIEW_FAIL`. | none (just diff text) | low |
| `npm run document-routes` | Regenerates `docs/API.md` from `@bp.route` decorators in `routes/`. | Read, Write, Edit | low |

## Wire `review-staged` as a pre-commit hook (from repo root)

```bash
cat > .git/hooks/pre-commit <<'EOF'
#!/bin/sh
cd "$(git rev-parse --show-toplevel)" && npx --prefix EuroTicket-1/sdk tsx EuroTicket-1/sdk/review-staged.ts
EOF
chmod +x .git/hooks/pre-commit
```

After this, every `git commit` runs the reviewer and aborts on `REVIEW_FAIL`.

## Notes

- Read-only is the default in the SDK. `document-routes.ts` is the only script that grants `Write`/`Edit`.
- All three scripts inherit `EuroTicket-1/.claude/settings.local.json` from the project — including the hooks. So edits made by `document-routes` still pass through the `.env`-block hook, the py syntax check, and the dup check.
- Don't commit your API key. The repo `.gitignore` already excludes `.env`.
