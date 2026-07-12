

const escapeCsvField = (value) => {
  const str = value == null ? '' : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const buildCsv = (rows, columns) => {
  const header = columns.map((col) => escapeCsvField(col.header)).join(',');
  const lines = rows.map((row) =>
    columns.map((col) => escapeCsvField(row[col.key])).join(',')
  );
  return [header, ...lines].join('\n');
};

export { buildCsv };
