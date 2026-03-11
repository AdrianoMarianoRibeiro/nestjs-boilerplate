#!/usr/bin/env bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_ROOT"

echo "==> Admin EID - Setup (projeto recém-clonado)"
echo ""

echo "--> Verificando pré-requisitos..."

if ! command -v node &>/dev/null; then
  echo "Erro: Node.js não encontrado. Instale Node.js >= 22."
  exit 1
fi

NODE_MAJOR=$(node -p "process.versions.node.split('.')[0]")
if [ "$NODE_MAJOR" -lt 22 ]; then
  echo "Erro: Node.js >= 22 é necessário (encontrado: $(node -v))."
  exit 1
fi

if ! command -v pnpm &>/dev/null; then
  echo "Erro: pnpm não encontrado. Instale com: npm install -g pnpm"
  exit 1
fi

echo "    Node $(node -v), pnpm $(pnpm -v) OK"
echo ""

echo "--> Instalando dependências (pnpm install)..."
pnpm install
echo ""

if [ ! -f .env ]; then
  echo "--> Criando .env a partir de .env.example..."
  cp .env.example .env
  echo "    .env criado. Ajuste os valores se necessário."
else
  echo "--> .env já existe, mantido."
fi
echo ""

need_jwt=0
if [ -f .env ]; then
  PRIV=$(grep '^JWT_PRIVATE_KEY=' .env | cut -d= -f2-)
  PUB=$(grep '^JWT_PUBLIC_KEY=' .env | cut -d= -f2-)
  if [ -z "$PRIV" ] || [ -z "$PUB" ]; then
    need_jwt=1
  fi
else
  need_jwt=1
fi

if [ "$need_jwt" -eq 1 ]; then
  echo "--> Gerando par de chaves RSA para JWT..."
  openssl genrsa -out private.pem 2048 2>/dev/null
  openssl rsa -in private.pem -pubout -out public.pem 2>/dev/null
  JWT_PRIVATE_KEY=$(base64 < private.pem | tr -d '\n')
  JWT_PUBLIC_KEY=$(base64 < public.pem | tr -d '\n')
  rm -f private.pem public.pem

  if [ -f .env ]; then
    grep -v '^JWT_PRIVATE_KEY=' .env | grep -v '^JWT_PUBLIC_KEY=' > .env.tmp || true
    echo "JWT_PRIVATE_KEY=$JWT_PRIVATE_KEY" >> .env.tmp
    echo "JWT_PUBLIC_KEY=$JWT_PUBLIC_KEY" >> .env.tmp
    mv .env.tmp .env
  else
    echo "JWT_PRIVATE_KEY=$JWT_PRIVATE_KEY" >> .env
    echo "JWT_PUBLIC_KEY=$JWT_PUBLIC_KEY" >> .env
  fi
  echo "    Chaves JWT geradas e salvas em .env"
else
  echo "--> Chaves JWT já configuradas em .env"
fi
echo ""

echo "--> Gerando Prisma Client..."
pnpm prisma generate
echo ""

echo "==> Setup concluído."
echo ""
echo "Próximos passos: ver docker/DOCKER.md (Como rodar em desenvolvimento / produção)"
echo ""
