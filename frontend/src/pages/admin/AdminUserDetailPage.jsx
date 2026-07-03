import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '../../components/Layout';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';
import { api } from '../../services/api';
import { formatRole } from '../../utils/formatRole';

export default function AdminUserDetailPage() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getUser(id)
      .then((data) => setUser(data.user))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <Layout title="User Detail">
        <LoadingSpinner message="Loading user details..." />
      </Layout>
    );
  }

  if (error || !user) {
    return (
      <Layout title="User Detail">
        <ErrorBanner message={error || 'User not found'} />
        <Link to="/admin/users" className="text-primary-600 hover:underline mt-4 inline-block">
          Back to users
        </Link>
      </Layout>
    );
  }

  return (
    <Layout title="User Detail">
      <Link to="/admin/users" className="text-primary-600 hover:underline text-sm mb-4 inline-block">
        ← Back to users
      </Link>
      <div className="card max-w-lg">
        <h1 className="text-2xl font-bold mb-6">{user.name}</h1>
        <dl className="space-y-4">
          <div>
            <dt className="text-sm text-gray-500">Email</dt>
            <dd className="font-medium">{user.email}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Address</dt>
            <dd className="font-medium">{user.address}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Role</dt>
            <dd className="font-medium">{formatRole(user.role)}</dd>
          </div>
          {user.role === 'STORE_OWNER' && (
            <div>
              <dt className="text-sm text-gray-500">Average Store Rating</dt>
              <dd className="font-medium">
                {user.avgRating !== null ? `${user.avgRating} ★` : 'No ratings yet'}
              </dd>
            </div>
          )}
          <div>
            <dt className="text-sm text-gray-500">Member Since</dt>
            <dd className="font-medium">{new Date(user.createdAt).toLocaleDateString()}</dd>
          </div>
        </dl>
      </div>
    </Layout>
  );
}
