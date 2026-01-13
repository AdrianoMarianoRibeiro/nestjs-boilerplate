# Projeto: API Clothing Store

## Tecnologias Utilizadas

- **NestJS 11**: Framework Node.js para construção de aplicações eficientes e escaláveis.
- **Prisma**: ORM moderno para Node.js e TypeScript.
- **PostgreSQL**: Banco de dados relacional de código aberto.
- **TypeScript**: Superset de JavaScript que adiciona tipagem estática.
- **UUID v7**: Identificadores únicos universais ordenáveis por tempo.
- **BigInt**: Para IDs internos de alto desempenho e escalabilidade.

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
  - Casos de Uso: `*UseCase`
  - Interfaces: `I*`
  - Controladores: `*Controller`
- **Tipagem Forte**: Uso extensivo de interfaces e tipos TypeScript para garantir segurança em tempo de desenvolvimento.
