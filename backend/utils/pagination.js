const paginate = async (query, page = 1, limit = 20) => {
  page = Math.max(1, parseInt(page, 10) || 1);
  limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const startIndex = (page - 1) * limit;
  const total = await query.model.countDocuments(query._conditions || {});

  query = query.skip(startIndex).limit(limit);

  const results = await query;

  const totalPages = Math.ceil(total / limit);

  const pagination = {
    page,
    limit,
    totalPages,
    total,
  };

  if (page < totalPages) {
    pagination.next = page + 1;
  }

  if (page > 1) {
    pagination.prev = page - 1;
  }

  return {
    data: results,
    pagination,
  };
};

module.exports = paginate;
