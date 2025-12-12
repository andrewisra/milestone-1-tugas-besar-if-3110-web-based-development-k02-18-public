export interface PaginationOptions {
  defaultPage?: number;
  defaultPageSize?: number;
  maxPageSize?: number;
}

export interface PaginationResult {
  page: number;
  pageSize: number;
  limit: number;
  offset: number;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export function getPagination(
  raw: { page?: any; pageSize?: any },
  options: PaginationOptions = {}
): PaginationResult {
  const defaultPage = options.defaultPage ?? 1;
  const defaultPageSize = options.defaultPageSize ?? 12;
  const maxPageSize = options.maxPageSize ?? 50;

  let page = parseInt(raw.page as string, 10);
  if (!Number.isFinite(page) || page < 1) {
    page = defaultPage;
  }

  let pageSize = parseInt(raw.pageSize as string, 10);
  if (!Number.isFinite(pageSize) || pageSize < 1) {
    pageSize = defaultPageSize;
  }
  if (pageSize > maxPageSize) {
    pageSize = maxPageSize;
  }

  const limit = pageSize;
  const offset = (page - 1) * pageSize;

  return { page, pageSize, limit, offset };
}


export function buildPaginationMeta(
  pagination: PaginationResult,
  total: number
): PaginationMeta {
  const { page, pageSize } = pagination;
  const totalPages = total === 0 ? 1 : Math.ceil(total / pageSize);

  return {
    page,
    pageSize,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}
