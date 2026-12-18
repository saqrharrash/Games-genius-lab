# Genius Lab — project notes

## Commands

- Install dependencies: `npm install`
- Run web prototype: `npm run dev`
- Build production bundle: `npm run build`
- Run unit tests: `npm test`
- Type-check all workspaces: `npm run typecheck`

## Architectural decisions

- The classification rules live in `@genius-lab/game-engine` and must remain independent from Phaser and React.
- The first product target is an offline-first Arabic RTL classroom experience.
- Curriculum edits are stored in `localStorage` as a temporary web prototype layer; migrate them to SQLite when the Electron desktop shell is added.
- Incorrect answers create a single recovery opportunity at the end of the round; recovery correct answers award reduced points.
- Accuracy analytics are based on first attempts, not recovery attempts.
