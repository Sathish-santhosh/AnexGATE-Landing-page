# Multi-stage production Dockerfile for AnexGATE Next.js Corporate & Learning Lab Site
FROM node:20-alpine AS builder

WORKDIR /app

ARG NEXT_PUBLIC_ANEXDRAW_URL=http://localhost:3006
ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_PUBLIC_ANEXDRAW_URL=${NEXT_PUBLIC_ANEXDRAW_URL}

COPY package.json package-lock.json ./
RUN npm ci

COPY next.config.js tsconfig.json tailwind.config.js postcss.config.js next-env.d.ts ./
COPY src ./src
COPY public ./public

RUN npm run build && npm prune --omit=dev

FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ARG NEXT_PUBLIC_ANEXDRAW_URL=http://localhost:3006
ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_PUBLIC_ANEXDRAW_URL=${NEXT_PUBLIC_ANEXDRAW_URL}

RUN addgroup -S nodejs && adduser -S nextjs -G nodejs

COPY --from=builder --chown=nextjs:nodejs /app/package.json ./package.json
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/node_modules ./node_modules

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["npx", "next", "start", "-H", "0.0.0.0", "-p", "3000"]
