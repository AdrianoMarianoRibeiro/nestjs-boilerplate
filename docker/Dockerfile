# ---- Builder ----
FROM node:22-alpine AS builder

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY prisma ./prisma/
COPY prisma.config.ts ./
COPY nest-cli.json tsconfig.json tsconfig.build.json ./
COPY src ./src/

RUN pnpm prisma generate && pnpm run build

# ---- Runner ----
FROM node:22-alpine AS runner

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod

COPY prisma ./prisma/
COPY prisma.config.ts ./
RUN pnpm prisma generate

COPY --from=builder /app/dist ./dist

EXPOSE 3333

USER node

CMD ["node", "dist/main.js"]
