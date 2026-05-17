# liatrio-app-mod-prep

A generalized Turborepo monorepo for modern full-stack TypeScript development.

## Tech stack
- Turborepo + pnpm workspaces
- NestJS API (`apps/api`)
- React + Vite frontend (`apps/web`)
- Tailwind CSS v4 with `@tailwindcss/vite`
- Zustand state management
- Shared workspace package for cross-app types (`@repo/shared`)

## Repository structure
- `apps/api`: NestJS backend with health endpoint and validation/CORS/config bootstrapping
- `apps/web`: React/Vite frontend with Tailwind and Zustand sample state
- `packages/shared`: Shared API contracts and lightweight types
- `packages/tsconfig`: Shared TypeScript base configs
- `packages/eslint-config`: Reserved workspace for shared linting extensions

## Setup
1. `corepack enable`
2. `pnpm install`
3. Copy `.env.example` to `.env` and adjust values as needed.

## Development commands
- `pnpm dev`: run all workspace dev scripts via Turbo
- `pnpm build`: build all apps/packages
- `pnpm lint`: lint all apps/packages
- `pnpm typecheck`: TypeScript checks
- `pnpm test`: test all apps/packages
- `pnpm format`: Prettier checks
- `pnpm check`: lint + typecheck + test + build
- `pnpm clean`: clean artifacts

## Environment variables
- `API_PORT=3000`
- `WEB_PORT=5173`
- `VITE_API_BASE_URL=http://localhost:3000`
- `CORS_ORIGIN=http://localhost:5173`

## Running API + web together
From repo root, run `pnpm dev`. Turbo runs both workspaces concurrently.

## Turbo usage
Root scripts delegate to Turbo tasks (`dev`, `build`, `lint`, `test`, `typecheck`, `format`, `clean`).

## Adding a new app/package
1. Create `apps/<name>` or `packages/<name>`.
2. Add workspace scripts (`build`, `lint`, `typecheck`, etc.).
3. Ensure tsconfig extends `@repo/tsconfig/*` where applicable.
4. Verify with `pnpm check`.

## Troubleshooting
- Run `pnpm clean && pnpm install` for dependency drift.
- Confirm env values if frontend cannot reach API.
- Ensure Node 20+ and Corepack-enabled pnpm.
