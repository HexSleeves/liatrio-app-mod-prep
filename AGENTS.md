# AGENTS.md

## Monorepo conventions
- Keep this repository a generalized monorepo scaffold, not an interview domain exercise.
- Use Turborepo task orchestration from root scripts.
- Prefer workspace dependencies (`workspace:*`) for internal packages.

## Coding standards
- TypeScript strict mode is required.
- Keep backend controllers thin and place logic in services/modules.
- Keep frontend state in focused stores/hooks.
- Reuse shared contracts from `@repo/shared`.

## Backend feature guidelines
- Add modules under `apps/api/src/<feature>`.
- Expose typed DTOs and validate at request boundaries.
- Keep config and environment handling centralized.

## Frontend feature guidelines
- Add reusable UI in `apps/web/src/components`.
- Place API calls in `apps/web/src/lib`.
- Place global/client state in `apps/web/src/stores`.

## Shared types guidelines
- Add cross-app types to `packages/shared/src`.
- Export all shared contracts via `packages/shared/src/index.ts`.

## Verification required before committing
Run from repo root:
1. `pnpm install`
2. `pnpm typecheck`
3. `pnpm lint`
4. `pnpm test`
5. `pnpm build`
6. `pnpm check`

## Guardrails
- Do not reintroduce desk-seating/problem-specific implementation code.
- Keep docs and scripts aligned with current monorepo behavior.
