import { useEffect, useState } from 'react';
import api from '../services/api';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'analyst' });
  const [error, setError] = useState('');

  const fetchUsers = async () => {
    const res = await api.get('/admin/users');
    setUsers(res.data.data);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/admin/users', form);
      setForm({ name: '', email: '', password: '', role: 'analyst' });
      await fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to create user.');
    }
  };

  const toggleStatus = async (u) => {
    await api.patch(`/admin/users/${u._id}`, { status: u.status === 'active' ? 'inactive' : 'active' });
    await fetchUsers();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">User Management</h2>
        <p className="text-sm text-slate-400">Administrator-only RBAC account provisioning</p>
      </div>

      {error && <div className="p-3 rounded-lg bg-red-500/15 border border-red-500/40 text-red-300 text-sm">{error}</div>}

      <form onSubmit={handleCreate} className="bg-slate-900 border border-slate-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-5 gap-3">
        <input
          required
          placeholder="Full Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm"
        />
        <input
          required
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm"
        />
        <input
          required
          type="password"
          minLength={8}
          placeholder="Password (min 8)"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm"
        />
        <select
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
          className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm"
        >
          <option value="analyst">Analyst</option>
          <option value="administrator">Administrator</option>
        </select>
        <button type="submit" className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-sm font-medium text-white">
          Add User
        </button>
      </form>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-800/60 text-slate-300">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Role</th>
              <th className="p-3">Status</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {users.map((u) => (
              <tr key={u._id}>
                <td className="p-3 font-medium">{u.name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3 capitalize">{u.role}</td>
                <td className="p-3 capitalize">{u.status}</td>
                <td className="p-3">
                  <button
                    onClick={() => toggleStatus(u)}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs"
                  >
                    {u.status === 'active' ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
