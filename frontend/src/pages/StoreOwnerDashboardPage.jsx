import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import SortableTable from '../components/SortableTable';
import { api } from '../services/api';

export default function StoreOwnerDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getStoreOwnerDashboard()
      .then(setDashboard)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { key: 'name', label: 'User Name' },
    { key: 'email', label: 'Email' },
    {
      key: 'rating',
      label: 'Rating',
      render: (row) => `${row.rating} ★`,
    },
    { key: 'storeName', label: 'Store' },
  ];

  return (
    <Layout title="Store Owner Dashboard">
      <h1 className="text-2xl font-bold mb-6">My Store Dashboard</h1>

      {error && <p className="error-text mb-4">{error}</p>}

      {loading ? (
        <div className="text-gray-500">Loading dashboard...</div>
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
            data={dashboard?.raters || []}
            loading={false}
            emptyMessage="No one has rated your store yet"
          />
        </>
      )}
    </Layout>
  );
}
