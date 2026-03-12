FROM node:20

WORKDIR /app

# configurar timezone para Brasil
ENV TZ=America/Sao_Paulo

# copiar dependências
COPY package*.json ./
COPY prisma ./prisma

RUN npm install

# gerar prisma client
RUN npx prisma generate

# copiar restante do projeto
COPY . .

# build do NestJS
RUN npm run build

EXPOSE 3335

CMD sh -c "npx prisma migrate deploy && node dist/main.js"
