import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/Layout';
import SortableTable from '../../components/SortableTable';
import Pagination from '../../components/Pagination';
import ErrorBanner from '../../components/ErrorBanner';
import { api } from '../../services/api';
import { useListQuery } from '../../hooks/useListQuery';

export default function AdminStoreListPage() {
  const fetchStores = useCallback((params) => api.getStores(params), []);
  const {
    data: stores,
    pagination,
    loading,
    error,
    page,
    setPage,
    filters,
    setFilters,
    applyFilters,
    sortBy,
    order,
    handleSort,
    setError,
  } = useListQuery(fetchStores, { name: '', email: '', address: '' });

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    {
      key: 'avgRating',
      label: 'Avg Rating',
      sortable: true,
      render: (row) => (row.avgRating !== null ? `${row.avgRating} ★` : 'No ratings'),
    },
  ];

  return (
    <Layout title="Stores">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Stores</h1>
        <Link to="/admin/stores/new" className="btn-primary text-sm">Add Store</Link>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError('')} />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          applyFilters();
        }}
        className="card mb-4 grid grid-cols-1 md:grid-cols-4 gap-3"
      >
        <input
          className="input-field"
          placeholder="Filter by name"
          value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })}
        />
        <input
          className="input-field"
          placeholder="Filter by email"
          value={filters.email}
          onChange={(e) => setFilters({ ...filters, email: e.target.value })}
        />
        <input
          className="input-field"
          placeholder="Filter by address"
          value={filters.address}
          onChange={(e) => setFilters({ ...filters, address: e.target.value })}
        />
        <button type="submit" className="btn-primary">Apply Filters</button>
      </form>

      <SortableTable
        columns={columns}
        data={stores}
        sortBy={sortBy}
        order={order}
        onSort={handleSort}
        loading={loading}
        emptyMessage="No stores found"
      />
      <Pagination pagination={pagination} onPageChange={setPage} />
    </Layout>
  );
}
