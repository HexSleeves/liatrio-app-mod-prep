# syntax=docker/dockerfile:1.7

ARG NODE_VERSION=20

FROM node:${NODE_VERSION}-alpine AS base
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
RUN corepack enable
WORKDIR /workspace

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY apps/api/package.json apps/api/
COPY packages/shared/package.json packages/shared/
COPY packages/tsconfig/package.json packages/tsconfig/
COPY packages/eslint-config/package.json packages/eslint-config/
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile

FROM deps AS build
COPY tsconfig.json eslint.config.mjs ./
COPY packages packages
COPY apps/api apps/api
RUN pnpm --filter @repo/shared build || true
RUN pnpm --filter @repo/api build
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm deploy --filter @repo/api --prod /prod/api

FROM node:${NODE_VERSION}-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
COPY --from=build --chown=app:app /prod/api/node_modules ./node_modules
COPY --from=build --chown=app:app /prod/api/package.json ./package.json
COPY --from=build --chown=app:app /workspace/apps/api/dist ./dist
USER app
EXPOSE 3000
ENV API_PORT=3000
CMD ["node", "dist/main.js"]
