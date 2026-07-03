import { useState, useEffect, useCallback } from 'react';

export function useListQuery(fetchFn, initialFilters = {}) {
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState(initialFilters);
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('asc');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10, sortBy, order, ...appliedFilters };
      Object.keys(params).forEach((k) => {
        if (params[k] === '' || params[k] == null) delete params[k];
      });
      const result = await fetchFn(params);
      setData(result.data);
      setPagination(result.pagination);
    } catch (err) {
      setError(err.message || 'Failed to load data');
      setData([]);
      setPagination(null);
    } finally {
      setLoading(false);
    }
  }, [fetchFn, page, appliedFilters, sortBy, order]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const applyFilters = () => {
    setAppliedFilters({ ...filters });
    setPage(1);
  };

  const handleSort = (key, newOrder) => {
    setSortBy(key);
    setOrder(newOrder);
    setPage(1);
  };

  return {
    data,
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
    refetch: fetchData,
    setError,
  };
}
