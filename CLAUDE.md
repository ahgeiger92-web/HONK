# CLAUDE.md

Read `HANDOFF.md` first. It's the full architecture map and the task list (physics: ragdolls and breakable cars; then visual fidelity).

Rules for this repo:
- The game is `game/game.js`, one strict-mode IIFE of about 3,000 lines. Grep before adding any top-level name; they all share one scope.
- `reference/feature-modules/` is already merged into game.js. Read it for understanding. Don't edit it or ship it.
- Keep the tone: absurd and deadpan. A goose that can rob a bank but can't use a doorknob (no thumbs). New player-facing text should read like the existing strings.
- After changes, run `python3 dev/build-dev.py` and the Playwright sims in `tests/` (one at a time). sim8 (driving), sim9 (police/fire), sim11 (bikes), sim13 (life) and sim14 (money/robbery) cover the systems most likely to break.
- The game must stay a static site (it's published as a hosted page). CDN or ES-module dependencies are fine. No server.
- The town is at the origin (±176 m), the prison map is at x≈+1000 and building interiors are at x≈−1000. Keep physics and rendering work scoped to where the player is.
