import { IPagination, IPaginationMeta } from '../interfaces';
import { PaginationMapper } from '../mappers/pagination.mapper';
import { HateoasLink } from '../utils/hateoas.util';

/**
 * Exemplo de uso da interface IPagination
 *
 * Este arquivo demonstra como usar o PaginationMapper e a interface IPagination
 * em diferentes cenários.
 */

// Tipo de exemplo para demonstração
interface User {
  id: string;
  name: string;
  email: string;
}

/**
 * Exemplo 1: Uso Básico - Mapeamento Simples
 */
function exemploBasico() {
  const users: User[] = [
    { id: '1', name: 'João Silva', email: 'joao@example.com' },
    { id: '2', name: 'Maria Santos', email: 'maria@example.com' },
  ];

  const meta: IPaginationMeta = {
    total: 100,
    page: 1,
    limit: 10,
    totalPages: 10,
    hasNextPage: true,
    hasPreviousPage: false,
  };

  const links: HateoasLink[] = [
    {
      rel: 'self',
      href: '/users?page=1&limit=10',
      method: 'GET',
      description: 'Página atual',
    },
    {
      rel: 'next',
      href: '/users?page=2&limit=10',
      method: 'GET',
      description: 'Próxima página',
    },
  ];

  const result: IPagination<User> = PaginationMapper.toPagination(
    users,
    meta,
    links,
  );

  console.log('Exemplo Básico:', JSON.stringify(result, null, 2));
  return result;
}

/**
 * Exemplo 2: Uso com calculateMeta
 */
function exemploComCalculateMeta() {
  const users: User[] = [
    { id: '1', name: 'João Silva', email: 'joao@example.com' },
  ];

  const total = 100;
  const page = 1;
  const limit = 10;

  // Calcula automaticamente os metadados
  const meta = PaginationMapper.calculateMeta(total, page, limit);

  const links: HateoasLink[] = [
    {
      rel: 'self',
      href: '/users?page=1&limit=10',
      method: 'GET',
    },
  ];

  const result: IPagination<User> = PaginationMapper.toPagination(
    users,
    meta,
    links,
  );

  console.log('Exemplo com calculateMeta:', JSON.stringify(result, null, 2));
  return result;
}

/**
 * Exemplo 3: Uso com generatePaginationLinks
 */
function exemploComGeneratePaginationLinks() {
  const users: User[] = [
    { id: '1', name: 'João Silva', email: 'joao@example.com' },
  ];

  const total = 100;
  const page = 2;
  const limit = 10;

  const meta = PaginationMapper.calculateMeta(total, page, limit);

  // Gera automaticamente os links de paginação
  const links = PaginationMapper.generatePaginationLinks(
    '/users',
    page,
    limit,
    meta.hasNextPage,
    meta.hasPreviousPage,
    [
      {
        rel: 'create',
        href: '/users',
        method: 'POST',
        description: 'Criar novo usuário',
      },
      {
        rel: 'export',
        href: '/users/export',
        method: 'GET',
        description: 'Exportar usuários',
      },
    ],
  );

  const result: IPagination<User> = PaginationMapper.toPagination(
    users,
    meta,
    links,
  );

  console.log(
    'Exemplo com generatePaginationLinks:',
    JSON.stringify(result, null, 2),
  );
  return result;
}

/**
 * Exemplo 4: Uso Completo (Recomendado)
 */
function exemploCompleto() {
  // Dados vindos do banco de dados
  const users: User[] = [
    { id: '1', name: 'João Silva', email: 'joao@example.com' },
    { id: '2', name: 'Maria Santos', email: 'maria@example.com' },
  ];

  // Parâmetros de paginação
  const total = 100; // Total de registros no banco
  const page = 2; // Página atual
  const limit = 10; // Items por página

  // 1. Calcular metadados
  const meta = PaginationMapper.calculateMeta(total, page, limit);

  // 2. Gerar links HATEOAS
  const links = PaginationMapper.generatePaginationLinks(
    '/users',
    page,
    limit,
    meta.hasNextPage,
    meta.hasPreviousPage,
    [
      {
        rel: 'create',
        href: '/users',
        method: 'POST',
        description: 'Criar novo usuário',
      },
    ],
  );

  // 3. Montar resposta paginada
  const result: IPagination<User> = PaginationMapper.toPagination(
    users,
    meta,
    links,
  );

  console.log('Exemplo Completo:', JSON.stringify(result, null, 2));
  return result;
}

/**
 * Exemplo 5: Uso com Query Params
 */
function exemploComQueryParams(page: number = 1, limit: number = 10) {
  const users: User[] = [
    { id: '1', name: 'João Silva', email: 'joao@example.com' },
  ];

  const total = 100;

  const meta = PaginationMapper.calculateMeta(total, page, limit);

  const links = PaginationMapper.generatePaginationLinks(
    '/users',
    page,
    limit,
    meta.hasNextPage,
    meta.hasPreviousPage,
  );

  const result: IPagination<User> = PaginationMapper.toPagination(
    users,
    meta,
    links,
  );

  return result;
}

/**
 * Exemplo 6: Lista Vazia
 */
function exemploListaVazia() {
  const users: User[] = [];

  const total = 0;
  const page = 1;
  const limit = 10;

  const meta = PaginationMapper.calculateMeta(total, page, limit);

  const links = PaginationMapper.generatePaginationLinks(
    '/users',
    page,
    limit,
    meta.hasNextPage,
    meta.hasPreviousPage,
  );

  const result: IPagination<User> = PaginationMapper.toPagination(
    users,
    meta,
    links,
  );

  console.log('Exemplo Lista Vazia:', JSON.stringify(result, null, 2));
  return result;
}

// Exportar exemplos para uso em testes
export const PaginationExamples = {
  exemploBasico,
  exemploComCalculateMeta,
  exemploComGeneratePaginationLinks,
  exemploCompleto,
  exemploComQueryParams,
  exemploListaVazia,
};
