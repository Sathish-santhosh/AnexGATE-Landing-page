# Multi-stage Dockerfile for the AnexGATE website monorepo (npm workspaces).
# One build, two runtime targets:
#   --target api  NestJS form API (captcha, forms, SQLite, mail) on port 4010
#   --target web  Next.js site on port 3000 (published as 3007 by docker-compose)
FROM node:22-alpine AS build

WORKDIR /app

# Built into the pages and the /api rewrite at build time: rebuild after changing them.
ARG API_URL=http://website-api:4010
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3007
ENV NEXT_TELEMETRY_DISABLED=1
ENV API_URL=${API_URL}
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}

COPY package.json package-lock.json ./
COPY packages/contracts/package.json packages/contracts/
COPY api/package.json api/
COPY web/package.json web/
RUN npm ci

COPY packages ./packages
COPY api ./api
COPY web ./web

RUN npm run build \
  && npm prune --omit=dev \
  && rm -rf web/.next/cache

# Shared runtime: production dependencies and the built contracts package.
FROM node:22-alpine AS runtime

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=build /app/package.json ./package.json
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/packages ./packages

FROM runtime AS api

COPY --from=build /app/api ./api
WORKDIR /app/api

# SQLite database and mail drop: mount a volume on /app/api/var to keep submissions.
RUN mkdir -p var/mail && chown -R node:node var

USER node

ENV PORT=4010
EXPOSE 4010

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:4010/api/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "dist/main"]

FROM runtime AS web

COPY --from=build --chown=node:node /app/web ./web
WORKDIR /app/web

USER node

ENV PORT=3000
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "/app/node_modules/next/dist/bin/next", "start", "-H", "0.0.0.0", "-p", "3000"]
