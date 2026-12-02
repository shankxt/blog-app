/**
 * Normalizes pagination metadata across all backend endpoints, including
 * GET /api/blogs/my (which omits hasNextPage/hasPrevPage) and out-of-range
 * page responses (where backend hasPrevPage can be true even when page > totalPages).
 */
export function normalizePagination(raw = {}, fallbackLimit = 10) {
  const currentPage = Math.max(1, Number(raw.currentPage ?? 1) || 1);
  const totalItems = Number(raw.totalBlogs ?? raw.totalUsers ?? 0) || 0;
  const limit = Number(raw.limit ?? fallbackLimit) || fallbackLimit;
  const totalPages = Number(raw.totalPages ?? Math.ceil(totalItems / limit)) || 0;

  const hasNextPage = totalPages > 0 && currentPage < totalPages;
  const hasPrevPage = totalPages > 0 && currentPage > 1 && currentPage <= totalPages;
  const isOutOfRange = totalPages > 0 && currentPage > totalPages;

  return {
    currentPage,
    totalItems,
    totalPages,
    limit,
    hasNextPage,
    hasPrevPage,
    isOutOfRange,
  };
}

export function extractEntityId(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object" && value._id) return String(value._id);
  return "";
}

/**
 * Resolves display labels safely for populated or unpopulated author/user fields.
 * Accounts for GET /api/blogs/:id returning { _id, email } without username,
 * and list endpoints returning raw ObjectId strings.
 */
export function formatAuthorLabel(author, currentUserId = "") {
  const id = extractEntityId(author);
  if (author && typeof author === "object") {
    if (author.username) return author.username;
    if (author.email) return author.email;
  }
  if (id && currentUserId && id === String(currentUserId)) {
    return "You";
  }
  if (id) {
    return `Member #${id.slice(-6)}`;
  }
  return "Community Member";
}
