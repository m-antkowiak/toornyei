# toornyei

An incremental (idle) browser game built around a single-elimination tournament. You place Enemies into a Bracket, commit your Champion, and watch it climb round by round, while the Enemies fight each other on their own and grow stronger from every win.

Every line of code in this repository was written by AI agents. The human side of the project is product design, architecture, specs and code review. See [How it's built](#how-its-built).

## The game

- **Set up the Bracket.** A 16-slot single-elimination tournament: your Champion in one slot, 15 Enemies you choose and place yourself. Placements can be saved and loaded.
- **Commit and watch.** Each Fight is auto-resolved in real time, attack speed against damage. All strategy happens before the Run: which Enemies go where, and when to commit.
- **The Bracket is alive.** Enemies fight each other in parallel. A winner absorbs the loser's Traits, Experience and Gold value, so the opponent you meet in round 4 is whatever survived and grew on its way there.
- **Grow between Runs.** Wins bank Experience, spent on Champion Upgrades (Damage, Attack Speed, HP, Regen). Passive growth levels each stat from what the Champion actually does in Fights.
- **Prestige.** Win the final round to raise the global Ladder Level, earn a prestige token and pick a Match modifier, a rule you attach to one match of the next Bracket.

The full domain language, including decisions and open design threads, lives in [`GLOSSARY.md`](./GLOSSARY.md).

## Status

Work in progress. The current phase is about mechanics and game systems. Visual polish comes after the systems are proven out.

**Playable now:** Bracket setup and saved setups, real-time Fights, the Enemy ecosystem, Experience and Champion Upgrades, passive growth and Regen, Prestige with Match modifiers, edge drawers and a mobile shop drawer.

**Next:** a richer Enemy catalog, a distinct twist on Prestige, and resource drops feeding buildings ([#16](https://github.com/m-antkowiak/toornyei/issues/16)).

## How it's built

The project is an experiment in building a real codebase entirely through AI agents ([Claude Code](https://claude.com/claude-code)), with a human acting as designer, architect and reviewer. The agent workflow is built on [mattpocock/skills](https://github.com/mattpocock/skills), kept in [`.agents/skills`](./.agents/skills).

Each feature goes through the same pipeline:

1. **Grilling.** The idea is stress-tested in a design interview until every decision is settled. Outcomes land in `GLOSSARY.md`.
2. **Spec.** The settled design is written up as a spec in a GitHub issue.
3. **Tickets.** The spec is split into small, independently shippable issues labelled `ready-for-agent`.
4. **Implementation.** Agents implement the issues in parallel, each in its own git worktree and branch.
5. **Review.** Every branch passes code review and the full check gate before it is merged.

The [issue tracker](https://github.com/m-antkowiak/toornyei/issues?q=is%3Aissue) shows the whole history, from grilling sessions to merged slices.

### Guardrails for agent-written code

Agents write code fast. These rules keep it maintainable:

- **Pure domain logic.** Game rules (fights, the Bracket, Experience, upgrades) live in `src/domain` as pure, unit-tested functions. Pinia stores in `src/stores` only hold state and call into the domain.
- **Names instead of comments.** ESLint bans comments in `src/`, so identifiers have to carry the meaning.
- **Strict linting.** oxlint and ESLint with `unicorn`, `sonarjs` and type-aware TypeScript rules.
- **One check gate.** `npm run check` runs oxlint, ESLint, the oxfmt format check, `vue-tsc` and Vitest, with no auto-fix. Nothing is reported as done until it passes.
- **A shared language.** `GLOSSARY.md` defines every domain term and the terms to avoid, so specs, issues and code use the same words.

## Tech stack

- [Vue 3](https://vuejs.org/) + TypeScript
- [Pinia](https://pinia.vuejs.org/) for state
- [Vue Flow](https://vueflow.dev/) for the pannable, zoomable Bracket canvas
- [Vite](https://vite.dev/) for dev and build
- [Vitest](https://vitest.dev/) for unit tests
- [oxlint](https://oxc.rs/) + [ESLint](https://eslint.org/) for linting, [oxfmt](https://oxc.rs/) for formatting

## Getting started

Requires Node `^22.18.0` or `>=24.12.0`.

```sh
npm install
npm run dev
```

### Other commands

```sh
npm run check         # full gate: lint, format check, type-check, tests (no auto-fix)
npm run build         # type-check and build for production
npm run test:unit     # run the unit tests in watch mode
npm run lint          # lint and auto-fix
npm run format        # format src/
```
