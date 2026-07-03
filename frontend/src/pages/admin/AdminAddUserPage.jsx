import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { api } from '../../services/api';
import { validateForm, validateName, validateEmail, validatePassword, validateAddress } from '../../utils/validation';

export default function AdminAddUserPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '', role: 'NORMAL_USER' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm({
      name: () => validateName(form.name),
      email: () => validateEmail(form.email),
      password: () => validatePassword(form.password),
      address: () => validateAddress(form.address),
    });
    if (validationErrors) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      await api.createUser(form);
      navigate('/admin/users');
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      else setErrors({ general: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Add User">
      <h1 className="text-2xl font-bold mb-6">Add New User</h1>
      <form onSubmit={handleSubmit} className="card max-w-lg space-y-4">
        <div>
          <label className="label">Name</label>
          <input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          {errors.name && <p className="error-text">{errors.name}</p>}
        </div>
        <div>
          <label className="label">Email</label>
          <input className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          {errors.email && <p className="error-text">{errors.email}</p>}
        </div>
        <div>
          <label className="label">Password</label>
          <input type="password" className="input-field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          {errors.password && <p className="error-text">{errors.password}</p>}
        </div>
        <div>
          <label className="label">Address</label>
          <textarea className="input-field" rows={3} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          {errors.address && <p className="error-text">{errors.address}</p>}
        </div>
        <div>
          <label className="label">Role</label>
          <select className="input-field" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="NORMAL_USER">Normal User</option>
            <option value="ADMIN">Administrator</option>
            <option value="STORE_OWNER">Store Owner</option>
          </select>
        </div>
        {errors.general && <p className="error-text">{errors.general}</p>}
        <div className="flex gap-3">
          <button type="submit" className="btn-primary" disabled={loading}>Create User</button>
          <button type="button" className="btn-secondary" onClick={() => navigate('/admin')}>Cancel</button>
        </div>
      </form>
    </Layout>
  );
}
