export interface IPaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface IPagination<T> {
  items: T[];
  meta: IPaginationMeta;
  _links: Record<string, any>;
}
