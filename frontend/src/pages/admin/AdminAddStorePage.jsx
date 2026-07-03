import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';
import { api } from '../../services/api';
import { validateForm, validateName, validateEmail, validateAddress } from '../../utils/validation';

export default function AdminAddStorePage() {
  const [form, setForm] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [owners, setOwners] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [ownersLoading, setOwnersLoading] = useState(true);
  const [ownersError, setOwnersError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api
      .getStoreOwners()
      .then((data) => setOwners(data.owners))
      .catch((err) => setOwnersError(err.message || 'Failed to load store owners'))
      .finally(() => setOwnersLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    let validationErrors = validateForm({
      name: () => validateName(form.name),
      email: () => validateEmail(form.email),
      address: () => validateAddress(form.address),
    }) || {};
    if (!form.ownerId) validationErrors.ownerId = 'Store owner is required';
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      await api.createStore(form);
      navigate('/admin/stores');
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      else setErrors({ general: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Add Store">
      <h1 className="text-2xl font-bold mb-6">Add New Store</h1>
      <ErrorBanner message={ownersError} />
      <form onSubmit={handleSubmit} className="card max-w-lg space-y-4">
        <div>
          <label className="label">Store Name</label>
          <input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          {errors.name && <p className="error-text">{errors.name}</p>}
        </div>
        <div>
          <label className="label">Email</label>
          <input className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          {errors.email && <p className="error-text">{errors.email}</p>}
        </div>
        <div>
          <label className="label">Address</label>
          <textarea className="input-field" rows={3} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          {errors.address && <p className="error-text">{errors.address}</p>}
        </div>
        <div>
          <label className="label">Store Owner</label>
          {ownersLoading ? (
            <LoadingSpinner message="Loading store owners..." />
          ) : owners.length === 0 ? (
            <p className="text-sm text-gray-500">
              No store owners found. Create a user with the Store Owner role first.
            </p>
          ) : (
            <select className="input-field" value={form.ownerId} onChange={(e) => setForm({ ...form, ownerId: e.target.value })}>
              <option value="">Select owner...</option>
              {owners.map((o) => (
                <option key={o.id} value={o.id}>{o.name} ({o.email})</option>
              ))}
            </select>
          )}
          {errors.ownerId && <p className="error-text">{errors.ownerId}</p>}
        </div>
        {errors.general && <p className="error-text">{errors.general}</p>}
        <div className="flex gap-3">
          <button type="submit" className="btn-primary" disabled={loading}>Create Store</button>
          <button type="button" className="btn-secondary" onClick={() => navigate('/admin')}>Cancel</button>
        </div>
      </form>
    </Layout>
  );
}
