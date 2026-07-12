const parseOrderBy = (filters, allowedFields, defaultField = 'createdAt') => {
  const sortBy = allowedFields.includes(filters.sortBy) ? filters.sortBy : defaultField;
  const sortOrder = filters.sortOrder === 'asc' ? 'asc' : 'desc';
  return { [sortBy]: sortOrder };
};

export { parseOrderBy };
