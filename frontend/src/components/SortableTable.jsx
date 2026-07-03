export default function SortableTable({ columns, data, sortBy, order, onSort, loading, emptyMessage }) {
  const handleSort = (key) => {
    if (!key) return;
    if (sortBy === key) {
      onSort(key, order === 'asc' ? 'desc' : 'asc');
    } else {
      onSort(key, 'asc');
    }
  };

  const sortIndicator = (key) => {
    if (sortBy !== key) return ' ↕';
    return order === 'asc' ? ' ↑' : ' ↓';
  };

  if (loading) {
    return (
      <div className="card text-center py-12 text-gray-500">Loading...</div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="card text-center py-12 text-gray-500">{emptyMessage || 'No data found'}</div>
    );
  }

  return (
    <div className="card overflow-x-auto p-0">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                aria-sort={
                  col.sortable && sortBy === col.key
                    ? order === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : undefined
                }
                className={`text-left px-4 py-3 font-medium text-gray-600 ${
                  col.sortable ? 'cursor-pointer hover:text-primary-600 select-none' : ''
                }`}
                onClick={() => col.sortable && handleSort(col.key)}
              >
                {col.label}
                {col.sortable && sortIndicator(col.key)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={row.id || i} className="border-b border-gray-100 hover:bg-gray-50">
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-3">
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
