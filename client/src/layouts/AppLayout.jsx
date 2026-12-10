import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Shield, LayoutDashboard, AlertTriangle, FileWarning, Bug, Users, ScrollText, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/threats', label: 'Threat Analysis', icon: AlertTriangle },
    { to: '/incidents', label: 'Incidents', icon: FileWarning },
    { to: '/vulnerabilities', label: 'Vulnerabilities', icon: Bug },
  ];

  if (user?.role === 'administrator') {
    navItems.push({ to: '/users', label: 'User Management', icon: Users });
    navItems.push({ to: '/audit-logs', label: 'Audit Trail', icon: ScrollText });
  }

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
        <div className="p-5 border-b border-slate-800 flex items-center gap-3">
          <Shield className="w-7 h-7 text-cyan-400" />
          <div>
            <h1 className="font-bold text-base tracking-wide">CSTAS</h1>
            <p className="text-xs text-slate-400">Threat Analysis</p>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive ? 'bg-cyan-500/15 text-cyan-300' : 'text-slate-300 hover:bg-slate-800'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-800">
          <div className="mb-3">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 capitalize">{user?.role}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm text-slate-200 transition"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
      <main className="flex-1 p-6 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
