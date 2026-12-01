export function parsePagination(page?: string, limit?: string) {
  const parsedPage = Number.parseInt(page ?? '1', 10);
  const parsedLimit = Number.parseInt(limit ?? '10', 10);
  const safePage = Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;
  const safeLimit = Number.isInteger(parsedLimit) ? Math.min(50, Math.max(1, parsedLimit)) : 10;

  return {
    page: safePage,
    limit: safeLimit,
    skip: (safePage - 1) * safeLimit,
  };
}
