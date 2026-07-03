import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/Layout';
import SortableTable from '../../components/SortableTable';
import Pagination from '../../components/Pagination';
import { api } from '../../services/api';

export default function AdminStoreListPage() {
  const [stores, setStores] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('asc');
  const [page, setPage] = useState(1);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10, sortBy, order, ...filters };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const data = await api.getStores(params);
      setStores(data.data);
      setPagination(data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, order, filters]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleSort = (key, newOrder) => {
    setSortBy(key);
    setOrder(newOrder);
    setPage(1);
  };

  const handleFilter = (e) => {
    e.preventDefault();
    setPage(1);
    fetchStores();
  };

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

      <form onSubmit={handleFilter} className="card mb-4 grid grid-cols-1 md:grid-cols-4 gap-3">
        <input className="input-field" placeholder="Filter by name" value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
        <input className="input-field" placeholder="Filter by email" value={filters.email}
          onChange={(e) => setFilters({ ...filters, email: e.target.value })} />
        <input className="input-field" placeholder="Filter by address" value={filters.address}
          onChange={(e) => setFilters({ ...filters, address: e.target.value })} />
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
