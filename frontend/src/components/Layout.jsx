import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { formatRole } from '../utils/formatRole';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/stores', label: 'Stores' },
  { to: '/admin/users', label: 'Users' },
];

export default function Layout({ children, title }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks =
    user?.role === 'ADMIN'
      ? ADMIN_LINKS
      : user?.role === 'NORMAL_USER'
        ? [{ to: '/stores', label: 'Browse Stores' }]
        : user?.role === 'STORE_OWNER'
          ? [{ to: '/store-owner', label: 'Dashboard' }]
          : [];

  return (
    <div className="min-h-screen">
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-6">
              <Link to="/" className="text-xl font-bold text-primary-600">
                Store Rating
              </Link>
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`text-sm hidden sm:inline ${
                    location.pathname.startsWith(link.to)
                      ? 'text-primary-600 font-medium'
                      : 'text-gray-600 hover:text-primary-600'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {title && <span className="text-gray-500 text-sm hidden md:inline">/ {title}</span>}
            </div>
            <div className="flex items-center gap-4">
              {user && (
                <>
                  <span className="text-sm text-gray-600 hidden sm:inline">
                    {user.name} ({formatRole(user.role)})
                  </span>
                  <Link to="/change-password" className="text-sm text-primary-600 hover:underline">
                    Change Password
                  </Link>
                  <button onClick={handleLogout} className="btn-secondary text-sm">
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">{children}</main>
    </div>
  );
}
