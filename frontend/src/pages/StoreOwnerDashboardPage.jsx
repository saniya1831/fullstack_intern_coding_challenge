import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import SortableTable from '../components/SortableTable';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import { api } from '../services/api';

export default function StoreOwnerDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('asc');

  useEffect(() => {
    api
      .getStoreOwnerDashboard()
      .then(setDashboard)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSort = (key, newOrder) => {
    setSortBy(key);
    setOrder(newOrder);
  };

  const raters = [...(dashboard?.raters || [])].sort((a, b) => {
    const av = a[sortBy] ?? '';
    const bv = b[sortBy] ?? '';
    if (sortBy === 'rating') {
      return order === 'desc' ? bv - av : av - bv;
    }
    return order === 'desc'
      ? String(bv).localeCompare(String(av))
      : String(av).localeCompare(String(bv));
  });

  const columns = [
    { key: 'name', label: 'User Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    {
      key: 'rating',
      label: 'Rating',
      sortable: true,
      render: (row) => `${row.rating} ★`,
    },
    { key: 'storeName', label: 'Store', sortable: true },
  ];

  return (
    <Layout title="Store Owner Dashboard">
      <h1 className="text-2xl font-bold mb-6">My Store Dashboard</h1>

      <ErrorBanner message={error} onDismiss={() => setError('')} />

      {loading ? (
        <LoadingSpinner message="Loading dashboard..." />
      ) : (
        <>
          <div className="card mb-6">
            <h2 className="text-lg font-semibold mb-2">Average Rating</h2>
            <p className="text-3xl font-bold text-yellow-500">
              {dashboard?.averageRating !== null
                ? `${dashboard.averageRating} ★`
                : 'No ratings yet'}
            </p>
            {dashboard?.stores?.length > 0 && (
              <p className="text-sm text-gray-500 mt-2">
                Stores: {dashboard.stores.map((s) => s.name).join(', ')}
              </p>
            )}
          </div>

          <h2 className="text-lg font-semibold mb-4">Users Who Rated Your Store</h2>
          <SortableTable
            columns={columns}
            data={raters}
            sortBy={sortBy}
            order={order}
            onSort={handleSort}
            loading={false}
            emptyMessage="No one has rated your store yet"
          />
        </>
      )}
    </Layout>
  );
}
