# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

EuroTicket — Flask web app for searching Polish railway routes. Users pick departure/arrival stations on an interactive map and see matching trains with timetables. UI text, comments, and the user-facing README are in Ukrainian — keep new user-visible strings in Ukrainian.

## Layout

The app lives at the **root of `EuroTicket-1/`** (not in a sub-folder):

```
EuroTicket-1/
├── app.py                 # Flask factory: create_app()
├── routes/                # Blueprints
│   ├── station_routes.py  # station_bp
│   ├── map_routes.py      # map_bp
│   └── train_routes.py    # train_bp
├── services/
│   ├── map_builder.py     # Folium map rendering
│   └── train_tracker.py   # PKP API client / live-train state
├── db_interface.py        # RouteService / query layer
├── db_helpers.py          # session helpers
├── graph_fill.py          # Graph table seed
├── data/                  # SQLite + seed JSON
├── static/, templates/
└── requirements.txt
```

## Commands

All from inside `EuroTicket-1/`:

```bash
pip install -r requirements.txt
python app.py                # http://localhost:5000 (Flask default)
```

There are no lint, format, or test commands wired up.

## Architecture

### Entry point — `app.py`

Uses the **application factory** pattern: `create_app()` builds the Flask instance, registers three blueprints (`station_bp`, `map_bp`, `train_bp`), and configures a teardown that closes per-request DB sessions stored on `flask.g.db_session`.

### Database

- Connection via SQLAlchemy `create_engine(DATABASE_URL, poolclass=QueuePool, pool_size=10, max_overflow=20)`.
- `DATABASE_URL` is read from `.env` (loaded by `python-dotenv`).
- `SessionLocal` factory injected into `app.config['SESSION_FACTORY']` — blueprints pull it from there.
- Per-request sessions are created lazily and stashed on `g.db_session`; `teardown_appcontext` closes them.

### Routes (Blueprints)

- `station_bp` — station listing, autocomplete, "reachable from X" lookup
- `map_bp` — Folium map HTML for the iframe
- `train_bp` — live trains / route search

### Services

- `map_builder.py` — builds the Folium `Map`, adds `CircleMarker`s, injects the inline JS that listens for `window.postMessage({type: 'HIGHLIGHT_STATIONS', ...})` from the parent page.
- `train_tracker.py` — wraps the PKP API (auth via `PKP_API_KEY`, `X-API-Key` header).

## iframe / postMessage contract

`templates/index.html` loads an `<iframe>` whose `src` is the map endpoint. Parent ↔ iframe communication:

- **Parent → iframe:** `iframe.contentWindow.postMessage({type: 'HIGHLIGHT_STATIONS', selected, reachable}, '*')`. The inline JS in `services/map_builder.py` mutates `CircleMarker` styles in place — no map re-render.
- **iframe → parent:** marker popups call `parent.selectStation(name)` (a function defined on the parent page).

If you change the marker DOM, tooltip format, or highlight protocol, **update both sides**. The tooltip is parsed as `"<name> (Платформ: N)"` by splitting on `' ('`.

## Secrets

- `.env` (gitignored) — contains `DATABASE_URL` and `PKP_API_KEY`.
- The `read_hook.js` PreToolUse hook **blocks** `Read`/`Grep` on any `.env*` file. Do not try to bypass.

## Style conventions

- Comments are sparse — only on genuinely complex code. Don't restate what well-named code already says.
- UI strings, user-facing README, and inline UI comments are in **Ukrainian**. Match existing style for new code.
- Commit messages are informal and short (existing style: `add: ...`, `fix: ...`).

## Deployment

`.github/workflows/deploy.yml` ships the repo to a DigitalOcean droplet on push to `main`. Don't touch unless you understand the SSH/SCP flow.
