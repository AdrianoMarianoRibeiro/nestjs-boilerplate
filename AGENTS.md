---
description: 
alwaysApply: true
---

# Projeto: API Clothing Store

API RESTful para gerenciamento de loja de roupas.

## Tecnologias Utilizadas

- **pnpm**: Gerenciador de pacotes.
- **NestJS 11**: Framework Node.js para construção de aplicações eficientes e escaláveis.
- **Prisma**: ORM moderno para Node.js e TypeScript.
- **PostgreSQL**: Banco de dados relacional de código aberto.
- **TypeScript**: Superset de JavaScript que adiciona tipagem estática.
- **UUID v7**: Identificadores únicos universais ordenáveis por tempo.

## Regras de Negócio

- A documentação da API deve ser feita em Português do Brasil.
- Usar o Swagger para documentação da API.
- Criar uma coleção em API_CLOTHING_STORE.postman_collection.json para importação no Postman na pasta docs.
- Para cada api dos controllers criar um decorator em src/common/decorators/docs/swagger com a documentação de como usar a api.
  - Explicar no decorator como usar a api.
  - Explicar no decorator quais são os parâmetros que a api recebe.
  - Explicar no decorator quais são os parâmetros que a api retorna.
  - Explicar no decorator quais são os erros que a api pode retornar.
  - Explicar no decorator quais são os códigos de status que a api pode retornar.
  - Explicar no decorator quais são os métodos HTTP que a api pode retornar.

## Princípios e Métodos de Aplicação

- **Clean Architecture**: Separação clara de preocupações entre camadas (Entity, Repository, UseCase, Controller).
- **SOLID**: Princípios de design orientado a objetos para código robusto.
- **DRY (Don't Repeat Yourself)**: Evitar duplicidade de lógica.
- **KISS (Keep It Simple, Stupid)**: Manter a simplicidade sempre que possível.
- **API Restful**: Uso correto de verbos HTTP e códigos de status.
- **HATEOAS**: Links hipermídia para navegabilidade da API.
- **Injeção de Dependência (DI)**: Desacoplamento de componentes através do NestJS.
- **Soft Delete**: Exclusão lógica de registros usando o campo `deletedAt`.
- **Nomenclatura Estrita**:
  - Repositórios: `*Repository`
  - Serviços: `*Service`
    - Somente para serviços externos usar `*Service`, para serviços internos usar `*UseCase`.
  - Casos de Uso: `*UseCase`
    - Sempre criar um useCase para cada operação.
  - Mappers: `*Mapper`
    - Sempre criar um mapper para cada operação para mapear o retorno do useCase para o controller.
  - Interfaces: `I*`
  - Controladores: `*Controller`
- **Tipagem Forte**: Uso extensivo de interfaces e tipos TypeScript para garantir segurança em tempo de desenvolvimento.
- **JWT**: Autenticação e autorização de usuários.
- **Best Practice Fortemente**:
  - Usar nome de variáveis e funções que sejam autoexplicativas e sigam as melhores práticas de programação.
    - Exemplo: em um for permissions as permission, nunca usar: permissions as p.
