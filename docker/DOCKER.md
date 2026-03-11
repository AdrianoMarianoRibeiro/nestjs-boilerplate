# Admin EID – Como rodar (dev e prod)

Execute os comandos **na raiz do projeto**. Para os composes em `docker/`, use `--env-file .env` para que variáveis como `${DB_USER}` sejam lidas do `.env` da raiz.

---

## Pré-requisitos

- Node.js >= 22, pnpm >= 9
- Docker + Docker Compose (para rodar com containers)

---

## Setup inicial (projeto recém-clonado)

```bash
./scripts/setup.sh
```

Instala dependências, cria `.env` a partir de `.env.example`, gera chaves JWT (se vazias) e roda `prisma generate`.

---

## Como rodar em desenvolvimento

### Com Docker (recomendado)

Sobe app, PostgreSQL e Redis; o app roda em modo watch.

```bash
docker compose --env-file .env -f docker/docker-compose.yml up --build
```

Em outro terminal, aplicar migrations e seed:

```bash
docker compose -f docker/docker-compose.yml exec app pnpm prisma migrate deploy
docker compose -f docker/docker-compose.yml exec app pnpm tsx prisma/seed.ts
```

Parar:

```bash
docker compose -f docker/docker-compose.yml down
```

### Sem Docker (PostgreSQL e Redis já rodando localmente)

```bash
pnpm prisma migrate dev
pnpm tsx prisma/seed.ts
pnpm start:dev
```

---

## Como rodar em produção

### Com Docker

Build e execução em modo produção (imagem otimizada, sem watch):

```bash
docker compose --env-file .env -f docker/docker-compose.prod.yml up --build -d
```

Migrations e seed (uma vez após subir):

```bash
docker compose -f docker/docker-compose.prod.yml exec app pnpm prisma migrate deploy
docker compose -f docker/docker-compose.prod.yml exec app pnpm tsx prisma/seed.ts
```

Parar:

```bash
docker compose -f docker/docker-compose.prod.yml down
```

### Sem Docker (deploy em servidor)

- Configure `.env` para produção (banco e Redis externos).
- Build: `pnpm install --frozen-lockfile && pnpm prisma generate && pnpm run build`
- Rodar: `pnpm start:prod` (ou `node dist/main.js`).
- Aplicar migrations no deploy: `pnpm prisma migrate deploy`.

---

## Estrutura de pastas (Docker e scripts)

| Pasta / ficheiro                 | Descrição                               |
| -------------------------------- | --------------------------------------- |
| `docker/Dockerfile`              | Imagem de produção (multi-stage).       |
| `docker/Dockerfile.dev`          | Imagem de desenvolvimento.              |
| `docker/docker-compose.yml`      | Stack dev: app + postgres + redis.      |
| `docker/docker-compose.prod.yml` | Stack prod: app + postgres + redis.     |
| `scripts/setup.sh`               | Setup inicial do projeto recém-clonado. |

Composes devem ser invocados **na raiz do projeto** com `-f docker/docker-compose.yml` ou `-f docker/docker-compose.prod.yml`.
