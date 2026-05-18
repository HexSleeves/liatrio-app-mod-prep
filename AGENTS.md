# AGENTS.md

## Commands

- Use Node 20 with Corepack; CI runs `corepack enable`, `pnpm install --frozen-lockfile`, then `pnpm check`.
- Root scripts delegate to Turbo: `pnpm dev`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format`, `pnpm clean`.
- `pnpm check` is the final gate and runs `lint -> typecheck -> test -> build`.
- Focus a package with filters, e.g. `pnpm --filter @repo/api test`, `pnpm --filter @repo/api test -- parking.spec.ts`, or `pnpm --filter @repo/api test -- -t "auto-assigns"`.

## Workspace Shape

- `pnpm-workspace.yaml` only includes direct `apps/*` and `packages/*`; do not assume nested `package.json` files are workspace packages.
- Current workspaces are `@repo/api`, `@repo/shared`, `@repo/tsconfig`, and `@repo/eslint-config`; use `workspace:*` for internal dependencies.
- Put cross-app contracts in `packages/shared/src` and export them from `packages/shared/src/index.ts`.

## API

- Nest entrypoint is `apps/api/src/main.ts`; `AppModule` wires global config, global Zod validation, database, health, garage, and parking modules.
- Keep controllers thin. Add request DTOs beside controllers and put behavior in services under `apps/api/src/<feature>`.
- Config comes from root `.env`/process env through `apps/api/src/config/env.ts`; defaults cover `API_PORT`, `CORS_ORIGIN`, and `DATABASE_URL`.
- Swagger is served by the API at `/docs`, with JSON at `/docs/json` and YAML at `/docs/yaml`.

## Database

- Drizzle schema lives in `apps/api/src/database/schema`; generated migrations live in `apps/api/drizzle`.
- Start local Postgres with `docker compose up -d postgres`, then apply migrations with `pnpm --filter @repo/api db:migrate`.
- Generate migrations with `pnpm --filter @repo/api db:generate`; `drizzle.config.ts` requires `DATABASE_URL` and loads root `.env`.

## Testing Notes

- API Jest tests are e2e-style and use the real `DatabaseService`; Postgres and migrated tables must exist before `pnpm --filter @repo/api test`.
- `@repo/shared` has a placeholder test script; do not treat root `pnpm test` as coverage for packages without real test commands.

## Gotchas

- Trust executable config over prose if paths disagree. For example, a frontend must live under a direct `apps/*` directory to be included in the pnpm workspace and Docker `--filter @repo/web` commands.
- Do not edit generated output or caches such as `dist`, `build`, `.turbo`, or `node_modules`.
