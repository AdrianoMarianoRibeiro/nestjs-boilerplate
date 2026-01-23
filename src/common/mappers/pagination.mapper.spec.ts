import { PaginationMapper } from './pagination.mapper';
import {
  IPagination,
  IPaginationMeta,
} from '../interfaces/pagination.interface';
import { HateoasLink } from '../utils/hateoas.util';

describe('PaginationMapper', () => {
  describe('toPagination', () => {
    it('deve criar uma resposta paginada com sucesso', () => {
      // Arrange
      const items = [
        { id: '1', name: 'Item 1' },
        { id: '2', name: 'Item 2' },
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
          href: '/items?page=1&limit=10',
          method: 'GET',
          description: 'Página atual',
        },
      ];

      // Act
      const result: IPagination<any> = PaginationMapper.toPagination(
        items,
        meta,
        links,
      );

      // Assert
      expect(result.items).toHaveLength(2);
      expect(result.meta).toEqual(meta);
      expect(result._links).toBeDefined();
    });

    it('deve lidar com lista vazia corretamente', () => {
      // Arrange
      const items = [];
      const meta: IPaginationMeta = {
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      };
      const links: HateoasLink[] = [];

      // Act
      const result = PaginationMapper.toPagination(items, meta, links);

      // Assert
      expect(result.items).toHaveLength(0);
      expect(result.meta.total).toBe(0);
    });
  });

  describe('calculateMeta', () => {
    it('deve calcular metadados corretamente para primeira página', () => {
      // Arrange
      const total = 100;
      const page = 1;
      const limit = 10;

      // Act
      const result = PaginationMapper.calculateMeta(total, page, limit);

      // Assert
      expect(result.total).toBe(100);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBe(10);
      expect(result.hasNextPage).toBe(true);
      expect(result.hasPreviousPage).toBe(false);
    });

    it('deve calcular metadados corretamente para página intermediária', () => {
      // Arrange
      const total = 100;
      const page = 5;
      const limit = 10;

      // Act
      const result = PaginationMapper.calculateMeta(total, page, limit);

      // Assert
      expect(result.totalPages).toBe(10);
      expect(result.hasNextPage).toBe(true);
      expect(result.hasPreviousPage).toBe(true);
    });

    it('deve calcular metadados corretamente para última página', () => {
      // Arrange
      const total = 100;
      const page = 10;
      const limit = 10;

      // Act
      const result = PaginationMapper.calculateMeta(total, page, limit);

      // Assert
      expect(result.totalPages).toBe(10);
      expect(result.hasNextPage).toBe(false);
      expect(result.hasPreviousPage).toBe(true);
    });

    it('deve calcular metadados corretamente quando total é zero', () => {
      // Arrange
      const total = 0;
      const page = 1;
      const limit = 10;

      // Act
      const result = PaginationMapper.calculateMeta(total, page, limit);

      // Assert
      expect(result.total).toBe(0);
      expect(result.totalPages).toBe(0);
      expect(result.hasNextPage).toBe(false);
      expect(result.hasPreviousPage).toBe(false);
    });

    it('deve arredondar totalPages para cima corretamente', () => {
      // Arrange
      const total = 95;
      const page = 1;
      const limit = 10;

      // Act
      const result = PaginationMapper.calculateMeta(total, page, limit);

      // Assert
      expect(result.totalPages).toBe(10); // Math.ceil(95 / 10) = 10
    });

    it('deve calcular metadados para um único item', () => {
      // Arrange
      const total = 1;
      const page = 1;
      const limit = 10;

      // Act
      const result = PaginationMapper.calculateMeta(total, page, limit);

      // Assert
      expect(result.totalPages).toBe(1);
      expect(result.hasNextPage).toBe(false);
      expect(result.hasPreviousPage).toBe(false);
    });
  });

  describe('generatePaginationLinks', () => {
    it('deve gerar links para primeira página com próxima página', () => {
      // Arrange
      const baseUrl = '/users';
      const page = 1;
      const limit = 10;
      const hasNextPage = true;
      const hasPreviousPage = false;

      // Act
      const result = PaginationMapper.generatePaginationLinks(
        baseUrl,
        page,
        limit,
        hasNextPage,
        hasPreviousPage,
      );

      // Assert
      expect(result).toContainEqual({
        rel: 'self',
        href: '/users?page=1&limit=10',
        method: 'GET',
        description: 'Página atual',
      });
      expect(result).toContainEqual({
        rel: 'next',
        href: '/users?page=2&limit=10',
        method: 'GET',
        description: 'Próxima página',
      });
      expect(result).toContainEqual({
        rel: 'first',
        href: '/users?page=1&limit=10',
        method: 'GET',
        description: 'Primeira página',
      });
      expect(result.some((link) => link.rel === 'previous')).toBe(false);
    });

    it('deve gerar links para página intermediária', () => {
      // Arrange
      const baseUrl = '/users';
      const page = 5;
      const limit = 10;
      const hasNextPage = true;
      const hasPreviousPage = true;

      // Act
      const result = PaginationMapper.generatePaginationLinks(
        baseUrl,
        page,
        limit,
        hasNextPage,
        hasPreviousPage,
      );

      // Assert
      expect(result.some((link) => link.rel === 'self')).toBe(true);
      expect(result.some((link) => link.rel === 'next')).toBe(true);
      expect(result.some((link) => link.rel === 'previous')).toBe(true);
      expect(result.some((link) => link.rel === 'first')).toBe(true);
      expect(result).toContainEqual({
        rel: 'previous',
        href: '/users?page=4&limit=10',
        method: 'GET',
        description: 'Página anterior',
      });
    });

    it('deve gerar links para última página', () => {
      // Arrange
      const baseUrl = '/users';
      const page = 10;
      const limit = 10;
      const hasNextPage = false;
      const hasPreviousPage = true;

      // Act
      const result = PaginationMapper.generatePaginationLinks(
        baseUrl,
        page,
        limit,
        hasNextPage,
        hasPreviousPage,
      );

      // Assert
      expect(result.some((link) => link.rel === 'next')).toBe(false);
      expect(result.some((link) => link.rel === 'previous')).toBe(true);
    });

    it('deve incluir links adicionais fornecidos', () => {
      // Arrange
      const baseUrl = '/users';
      const page = 1;
      const limit = 10;
      const hasNextPage = true;
      const hasPreviousPage = false;
      const additionalLinks: HateoasLink[] = [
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
      ];

      // Act
      const result = PaginationMapper.generatePaginationLinks(
        baseUrl,
        page,
        limit,
        hasNextPage,
        hasPreviousPage,
        additionalLinks,
      );

      // Assert
      expect(result).toContainEqual({
        rel: 'create',
        href: '/users',
        method: 'POST',
        description: 'Criar novo usuário',
      });
      expect(result).toContainEqual({
        rel: 'export',
        href: '/users/export',
        method: 'GET',
        description: 'Exportar usuários',
      });
    });

    it('deve lidar com links adicionais vazios', () => {
      // Arrange
      const baseUrl = '/users';
      const page = 1;
      const limit = 10;
      const hasNextPage = false;
      const hasPreviousPage = false;
      const additionalLinks: HateoasLink[] = [];

      // Act
      const result = PaginationMapper.generatePaginationLinks(
        baseUrl,
        page,
        limit,
        hasNextPage,
        hasPreviousPage,
        additionalLinks,
      );

      // Assert
      expect(result.length).toBeGreaterThan(0);
      expect(result.some((link) => link.rel === 'self')).toBe(true);
      expect(result.some((link) => link.rel === 'first')).toBe(true);
    });
  });

  describe('Integração completa', () => {
    it('deve criar uma resposta paginada completa com todos os métodos', () => {
      // Arrange
      const items = [
        { id: '1', name: 'Item 1' },
        { id: '2', name: 'Item 2' },
      ];
      const total = 100;
      const page = 2;
      const limit = 10;

      // Act
      const meta = PaginationMapper.calculateMeta(total, page, limit);
      const links = PaginationMapper.generatePaginationLinks(
        '/items',
        page,
        limit,
        meta.hasNextPage,
        meta.hasPreviousPage,
        [
          {
            rel: 'create',
            href: '/items',
            method: 'POST',
            description: 'Criar novo item',
          },
        ],
      );
      const result = PaginationMapper.toPagination(items, meta, links);

      // Assert
      expect(result.items).toHaveLength(2);
      expect(result.meta.total).toBe(100);
      expect(result.meta.page).toBe(2);
      expect(result.meta.limit).toBe(10);
      expect(result.meta.totalPages).toBe(10);
      expect(result.meta.hasNextPage).toBe(true);
      expect(result.meta.hasPreviousPage).toBe(true);
      expect(result._links).toBeDefined();
    });
  });
});
