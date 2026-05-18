# syntax=docker/dockerfile:1.7

ARG NODE_VERSION=20

FROM node:${NODE_VERSION}-alpine AS base
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
ENV HUSKY=0
ENV CI=true
RUN corepack enable
WORKDIR /workspace

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY packages/shared/package.json packages/shared/
COPY packages/tsconfig/package.json packages/tsconfig/
COPY packages/eslint-config/package.json packages/eslint-config/
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile

FROM deps AS build
COPY tsconfig.json turbo.json eslint.config.mjs ./
COPY packages packages
COPY apps/api apps/api
RUN pnpm --filter @repo/shared build
RUN pnpm --filter @repo/api build
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile --prod --ignore-scripts

FROM node:${NODE_VERSION}-alpine AS runtime
ENV NODE_ENV=production
ENV API_PORT=3000
RUN addgroup -S app && adduser -S app -G app
WORKDIR /workspace
COPY --from=build --chown=app:app /workspace/node_modules ./node_modules
COPY --from=build --chown=app:app /workspace/package.json ./package.json
COPY --from=build --chown=app:app /workspace/pnpm-workspace.yaml ./pnpm-workspace.yaml
COPY --from=build --chown=app:app /workspace/apps/api/package.json ./apps/api/package.json
COPY --from=build --chown=app:app /workspace/apps/api/node_modules ./apps/api/node_modules
COPY --from=build --chown=app:app /workspace/apps/api/dist ./apps/api/dist
COPY --from=build --chown=app:app /workspace/apps/api/drizzle ./apps/api/drizzle
COPY --from=build --chown=app:app /workspace/packages/shared/package.json ./packages/shared/package.json
COPY --from=build --chown=app:app /workspace/packages/shared/node_modules ./packages/shared/node_modules
COPY --from=build --chown=app:app /workspace/packages/shared/dist ./packages/shared/dist
USER app
WORKDIR /workspace/apps/api
EXPOSE 3000
CMD ["node", "dist/main.js"]
