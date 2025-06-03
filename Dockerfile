FROM node:22-alpine AS runner
RUN apk add --no-cache gcompat
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
ENV DB_FILE_NAME="file:/app/data/data.db"
RUN corepack enable
WORKDIR /app

USER root
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 hono

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.json drizzle.config.ts /app/
COPY src /app/src
RUN pnpm i --frozen-lockfile && pnpm run build
COPY static /app/static
# RUN mkdir -p /app/data && touch /app/data/data.db && chown -R hono:nodejs /app/data
# RUN pnpm run db:push

USER hono
EXPOSE 3000

ENTRYPOINT ["node"]
CMD ["/app/dist/src/index.js"]
