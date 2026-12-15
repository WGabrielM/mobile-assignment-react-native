# API images. Build from the repository root (the monorepo is the build context):
#   docker build -f apps/api/Dockerfile -t team-tasks-api .                      (server)
#   docker build -f apps/api/Dockerfile --target migrate -t team-tasks-migrate .  (migrations)

# --- Build: compile the shared contract and the API --------------------------------------
FROM node:22-alpine AS build
# The Prisma migration engine (used by the `migrate` target) needs OpenSSL on Alpine.
RUN apk add --no-cache openssl
WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/api/package.json apps/api/
# Only the API and the shared contract: the mobile workspace is not needed. The root
# postinstall is skipped (it would build before the sources are copied).
RUN npm ci --ignore-scripts --workspace @team-tasks/shared --workspace @team-tasks/api \
    --include-workspace-root \
 && npm rebuild @prisma/engines prisma

COPY tsconfig.base.json ./
COPY packages/shared packages/shared
COPY apps/api apps/api
RUN npm run build -w @team-tasks/shared \
 && npm run db:generate -w @team-tasks/api \
 && npm run build -w @team-tasks/api

# --- Migrate: one-off job applying pending migrations (run before each deploy) -----------
FROM build AS migrate
WORKDIR /app/apps/api
USER node
CMD ["npx", "prisma", "migrate", "deploy"]

# --- Runtime: production dependencies and compiled output only ---------------------------
FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/api/package.json apps/api/
# The prisma CLI and typescript are optional peers of @prisma/client, flagged "devOptional"
# in the lockfile: npm leaves them out only when both dev and optional are omitted.
RUN npm ci --omit=dev --omit=optional --omit=peer --ignore-scripts \
    --workspace @team-tasks/shared --workspace @team-tasks/api \
 && npm cache clean --force

COPY --from=build /app/packages/shared/dist packages/shared/dist
COPY --from=build /app/apps/api/dist apps/api/dist

WORKDIR /app/apps/api
USER node
EXPOSE 3333
HEALTHCHECK --interval=15s --timeout=3s --start-period=10s \
  CMD wget -qO- "http://127.0.0.1:${PORT:-3333}/health" > /dev/null || exit 1
CMD ["node", "--enable-source-maps", "dist/server.js"]
