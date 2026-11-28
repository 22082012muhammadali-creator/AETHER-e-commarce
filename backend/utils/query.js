const getPagination = (query = {}) => {
  const requestedPage = Number.parseInt(query.page, 10);
  const requestedLimit = Number.parseInt(query.limit, 10);
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const limit = Number.isFinite(requestedLimit) && requestedLimit > 0
    ? Math.min(requestedLimit, 100)
    : 12;
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

const getPaginationMeta = (page, limit, total) => ({
  page,
  limit,
  total,
  pages: Math.max(Math.ceil(total / limit), 1),
});

const SORT_MAP = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  "price-low": { price: 1 },
  "price-high": { price: -1 },
  "price-asc": { price: 1 },
  "price-desc": { price: -1 },
  rating: { rating: -1, reviewsCount: -1 },
  popular: { isFeatured: -1, sold: -1, rating: -1 },
  featured: { isFeatured: -1, createdAt: -1 },
  name: { name: 1 },
};

const getSort = (sort, fallback = { createdAt: -1 }) =>
  SORT_MAP[sort] || fallback;

module.exports = { getPagination, getPaginationMeta, getSort };
