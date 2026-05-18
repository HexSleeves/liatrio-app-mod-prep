# Feedback

Scope: latest parking garage API change set after the follow-up edits on top of `25d6c1b feat(api): add parking garage management endpoints`.

## Findings

1. `apps/web` is staged as moved into `apps/api/src/database/web`.

   The root workspace no longer sees `@repo/web`, so the green root checks are no longer covering the frontend package. The API `tsconfig` now excludes `src/database/web`, which hides the type errors but does not fix the accidental package move.

   Evidence:
   - `git status --short` shows `R apps/web/... -> apps/api/src/database/web/...`.
   - `pnpm typecheck`, `pnpm test`, and `pnpm build` only list `@repo/api`, `@repo/eslint-config`, `@repo/shared`, and `@repo/tsconfig`; `@repo/web` is absent.
   - `find apps -maxdepth 4 -name package.json` only reports `apps/api/package.json`.
   - `AGENTS.md` now documents the reduced workspace set as if `@repo/web` no longer exists.

   Suggested fix: move the frontend back to `apps/web`, restore its lockfile importer, and keep generated artifacts such as `.turbo` and `node_modules` out of the commit.

2. Drizzle config is inconsistent between the index and worktree.

   The staged index deletes `apps/api/src/database/drizzle.config.ts` and stages a generated `drizzle.config.js`, while the worktree deletes that JS file and has a new untracked TS config. A commit from the current index would not match the package scripts, which still point at the TS config path.

   Evidence:
   - `apps/api/package.json:15-17` runs Drizzle with `--config ./src/database/drizzle.config.ts`.
   - `git status --short` shows `AD apps/api/src/database/drizzle.config.js`, `D apps/api/src/database/drizzle.config.ts`, and `?? apps/api/src/database/drizzle.config.ts`.

   Suggested fix: stage the intended TypeScript config and unstage/remove the generated JS config, or update all scripts and staged files consistently.

3. Migration files are duplicated for the same baseline schema.

   There are two `0000_*` migration SQL files with the same create-table baseline content. The journal points at `0000_peaceful_black_widow`, while `0000_familiar_clint_barton.sql` remains in the folder. Running both would attempt to create the same enum/tables twice.

   Evidence:
   - `apps/api/drizzle/meta/_journal.json` references only `0000_peaceful_black_widow`.
   - `apps/api/drizzle/0000_familiar_clint_barton.sql` and `apps/api/drizzle/0000_peaceful_black_widow.sql` both create `spot_status`, `floors`, `bays`, `spots`, and `parking_sessions`.

   Suggested fix: keep one baseline migration and align the journal/snapshot with that one file.

## Notes

- The previous functional feedback on spot response shape, active spot uniqueness, and optional auto-assignment has been mostly addressed.
- `pnpm typecheck`: passed, but only for the remaining workspace packages.
- `pnpm lint`: passed, but only for the remaining workspace packages.
- `pnpm test`: passed, 2 suites / 6 tests, but only for the remaining workspace packages.
- `pnpm build`: passed, but only for the remaining workspace packages.
