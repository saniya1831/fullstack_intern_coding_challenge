import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';
import { api } from '../../services/api';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getAdminStats()
      .then(setStats)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout title="Admin Dashboard">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="flex gap-3">
          <Link to="/admin/stores/new" className="btn-primary text-sm">
            Add Store
          </Link>
          <Link to="/admin/users/new" className="btn-primary text-sm">
            Add User
          </Link>
        </div>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError('')} />

      {loading ? (
        <LoadingSpinner message="Loading stats..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard label="Total Users" value={stats?.totalUsers} icon="👥" />
          <StatCard label="Total Stores" value={stats?.totalStores} icon="🏪" />
          <StatCard label="Total Ratings" value={stats?.totalRatings} icon="⭐" />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link to="/admin/stores" className="card hover:border-primary-300 transition">
          <h2 className="font-semibold text-lg">Manage Stores</h2>
          <p className="text-gray-500 text-sm mt-1">View, sort, and filter all stores</p>
        </Link>
        <Link to="/admin/users" className="card hover:border-primary-300 transition">
          <h2 className="font-semibold text-lg">Manage Users</h2>
          <p className="text-gray-500 text-sm mt-1">View, sort, and filter all users</p>
        </Link>
      </div>
    </Layout>
  );
}
