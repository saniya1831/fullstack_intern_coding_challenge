import { useCallback, useState } from 'react';
import Layout from '../components/Layout';
import StarRating from '../components/StarRating';
import Pagination from '../components/Pagination';
import ErrorBanner from '../components/ErrorBanner';
import LoadingSpinner from '../components/LoadingSpinner';
import { api } from '../services/api';
import { useListQuery } from '../hooks/useListQuery';

export default function UserStoreBrowsePage() {
  const fetchStores = useCallback((params) => api.browseStores(params), []);
  const {
    data: stores,
    pagination,
    loading,
    error,
    page,
    setPage,
    filters: search,
    setFilters: setSearch,
    applyFilters,
    refetch,
    setError,
  } = useListQuery(fetchStores, { name: '', address: '' });

  const [ratingLoading, setRatingLoading] = useState(null);
  const [ratingError, setRatingError] = useState('');

  const handleRate = async (storeId, value) => {
    setRatingLoading(storeId);
    setRatingError('');
    try {
      await api.submitRating({ storeId, value });
      await refetch();
    } catch (err) {
      setRatingError(err.message || 'Failed to submit rating');
    } finally {
      setRatingLoading(null);
    }
  };

  return (
    <Layout title="Browse Stores">
      <h1 className="text-2xl font-bold mb-6">Browse Stores</h1>

      <ErrorBanner message={error} onDismiss={() => setError('')} />
      <ErrorBanner message={ratingError} onDismiss={() => setRatingError('')} />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          applyFilters();
        }}
        className="card mb-6 grid grid-cols-1 md:grid-cols-3 gap-3"
      >
        <input
          className="input-field"
          placeholder="Search by store name"
          value={search.name}
          onChange={(e) => setSearch({ ...search, name: e.target.value })}
        />
        <input
          className="input-field"
          placeholder="Search by address"
          value={search.address}
          onChange={(e) => setSearch({ ...search, address: e.target.value })}
        />
        <button type="submit" className="btn-primary">Search</button>
      </form>

      {loading ? (
        <LoadingSpinner message="Loading stores..." />
      ) : stores.length === 0 ? (
        <div className="card text-center py-12 text-gray-500">No stores found</div>
      ) : (
        <div className="space-y-4">
          {stores.map((store) => (
            <div key={store.id} className="card">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold">{store.name}</h2>
                  <p className="text-gray-500 text-sm mt-1">{store.address}</p>
                  <p className="text-sm mt-2">
                    Overall:{' '}
                    {store.avgRating !== null ? (
                      <span className="text-yellow-500 font-medium">{store.avgRating} ★</span>
                    ) : (
                      <span className="text-gray-400">No ratings yet</span>
                    )}
                  </p>
                </div>
                <div className="flex flex-col items-start sm:items-end gap-2">
                  <span className="text-sm text-gray-600">
                    {store.userRating ? 'Your rating:' : 'Rate this store:'}
                  </span>
                  <StarRating
                    value={store.userRating || 0}
                    onChange={(val) => handleRate(store.id, val)}
                    readonly={ratingLoading === store.id}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />
    </Layout>
  );
}
