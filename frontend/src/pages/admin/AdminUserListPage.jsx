import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/Layout';
import SortableTable from '../../components/SortableTable';
import Pagination from '../../components/Pagination';
import ErrorBanner from '../../components/ErrorBanner';
import { api } from '../../services/api';
import { useListQuery } from '../../hooks/useListQuery';
import { formatRole } from '../../utils/formatRole';

export default function AdminUserListPage() {
  const fetchUsers = useCallback((params) => api.getUsers(params), []);
  const {
    data: users,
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
  } = useListQuery(fetchUsers, { name: '', email: '', address: '', role: '' });

  const columns = [
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (row) => (
        <Link to={`/admin/users/${row.id}`} className="text-primary-600 hover:underline">
          {row.name}
        </Link>
      ),
    },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (row) => formatRole(row.role),
    },
  ];

  return (
    <Layout title="Users">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Users</h1>
        <Link to="/admin/users/new" className="btn-primary text-sm">Add User</Link>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError('')} />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          applyFilters();
        }}
        className="card mb-4 grid grid-cols-1 md:grid-cols-5 gap-3"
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
        <select
          className="input-field"
          value={filters.role}
          onChange={(e) => setFilters({ ...filters, role: e.target.value })}
        >
          <option value="">All Roles</option>
          <option value="ADMIN">Admin</option>
          <option value="NORMAL_USER">Normal User</option>
          <option value="STORE_OWNER">Store Owner</option>
        </select>
        <button type="submit" className="btn-primary">Apply Filters</button>
      </form>

      <SortableTable
        columns={columns}
        data={users}
        sortBy={sortBy}
        order={order}
        onSort={handleSort}
        loading={loading}
        emptyMessage="No users found"
      />
      <Pagination pagination={pagination} onPageChange={setPage} />
    </Layout>
  );
}
