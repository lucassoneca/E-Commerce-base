const MAX_LIMIT = 100;

/** Normaliza página e limite vindos da query, com teto para proteger o banco. */
export function getPagination(page: number, limit: number, defaultLimit: number) {
  const safePage = Number.isInteger(page) && page > 0 ? page : 1;
  const safeLimit = Number.isInteger(limit) && limit > 0 ? Math.min(limit, MAX_LIMIT) : defaultLimit;
  return { page: safePage, limit: safeLimit, skip: (safePage - 1) * safeLimit };
}
