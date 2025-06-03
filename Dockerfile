FROM node:22-alpine AS builder

# Enable pnpm and install build deps
RUN apk add --no-cache gcompat
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
ENV DB_FILE_NAME="file:data/data.db"
RUN corepack enable
WORKDIR /app

COPY src ./src
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.json drizzle.config.ts ./

RUN mkdir -p /app/data && touch /app/data/data.db
RUN pnpm install --frozen-lockfile \
    && pnpm run build \
    && pnpm run db:push \
    && pnpm prune --production

# Final clean stage without reusing base
FROM node:22-alpine AS runner
WORKDIR /app
ENV DB_FILE_NAME="file:data/data.db"

USER root
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 hono

COPY --from=builder --chown=hono:nodejs /app/dist /app/dist
COPY --from=builder --chown=hono:nodejs /app/node_modules /app/node_modules
COPY --from=builder --chown=hono:nodejs /app/package.json /app/package.json
COPY --from=builder --chown=hono:nodejs /app/data/data.db /app/data/data.db
COPY static /app/static

USER hono
EXPOSE 3000

ENTRYPOINT ["node"]
CMD ["/app/dist/src/index.js"]
