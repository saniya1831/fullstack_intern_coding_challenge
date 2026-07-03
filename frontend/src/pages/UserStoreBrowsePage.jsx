import { useEffect, useState, useCallback } from 'react';
import Layout from '../../components/Layout';
import StarRating from '../../components/StarRating';
import Pagination from '../../components/Pagination';
import { api } from '../../services/api';

export default function UserStoreBrowsePage() {
  const [stores, setStores] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState({ name: '', address: '' });
  const [page, setPage] = useState(1);
  const [ratingLoading, setRatingLoading] = useState(null);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10, ...search };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const data = await api.browseStores(params);
      setStores(data.data);
      setPagination(data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchStores();
  };

  const handleRate = async (storeId, value) => {
    setRatingLoading(storeId);
    try {
      await api.submitRating({ storeId, value });
      setStores((prev) =>
        prev.map((s) => (s.id === storeId ? { ...s, userRating: value } : s))
      );
    } catch (err) {
      alert(err.message || 'Failed to submit rating');
    } finally {
      setRatingLoading(null);
    }
  };

  return (
    <Layout title="Browse Stores">
      <h1 className="text-2xl font-bold mb-6">Browse Stores</h1>

      <form onSubmit={handleSearch} className="card mb-6 grid grid-cols-1 md:grid-cols-3 gap-3">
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
        <div className="text-gray-500 text-center py-12">Loading stores...</div>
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
