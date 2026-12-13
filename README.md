# game-4-in-row

A browser and Bun implementation of Four in a Row. Play against a minimax computer player.

Choose who starts and the computer's search depth (1-10, default 5) for each game. In the console, press Enter to keep the default.

## Quick Start

Requires [Bun](https://bun.sh/) and a modern browser.

```sh
bun install --frozen-lockfile
bun run start # Console game
bun run serve # Browser game at http://localhost:3000
```

## Project Structure

- `src/board.ts` — board state, rules, and `Board`-scoped types/constants
- `src/game.ts` — shared session state, chosen depth, turn flow, and outcome
- `src/minimax.ts` — `Minimax` class with alpha-beta search
- `src/browser.ts`, `src/console.ts` — browser and terminal interfaces
- `tests/` — board and minimax tests

## Development (Humans and Agents)

- Keep game rules and AI independent of the UI; put presentation in the browser or console module.
- Add tests alongside the affected area. `dist/` is generated; do not edit it directly.
- Before handoff, run:

```sh
bun test
bun run typecheck
bun run build
bun run benchmark # Optional Minimax timings; not part of test pass/fail
```

There are no runtime dependencies; keep additions minimal.

## GitHub Pages

Actions tests, type-checks, and builds on pushes and pull requests; successful default-branch builds deploy to Pages. Dependabot groups weekly Bun and Actions updates and requests auto-merge only after CI passes for the current commit. Require the `build` check and enable **Allow auto-merge** in repository settings. Workflows use `ubuntu-slim`, which costs less for private repositories; standard runners are free for public repositories and Pages.

## License

GPL-3.0; see [LICENSE](LICENSE).
