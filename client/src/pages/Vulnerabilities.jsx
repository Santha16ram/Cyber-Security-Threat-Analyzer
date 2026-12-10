import { useEffect, useState } from 'react';
import api from '../services/api';
import SeverityBadge from '../components/SeverityBadge';

export default function Vulnerabilities() {
  const [vulns, setVulns] = useState([]);
  const [form, setForm] = useState({ assetName: '', affectedService: '', title: '', severity: 'medium', scanner: 'OpenVAS' });

  const fetchVulns = async () => {
    const res = await api.get('/vulnerabilities');
    setVulns(res.data.data);
  };

  useEffect(() => {
    fetchVulns();
  }, []);

  const handleImport = async (e) => {
    e.preventDefault();
    await api.post('/vulnerabilities/import', form);
    setForm({ assetName: '', affectedService: '', title: '', severity: 'medium', scanner: 'OpenVAS' });
    await fetchVulns();
  };

  const handleStatusChange = async (id, status) => {
    await api.patch(`/vulnerabilities/${id}`, { status });
    await fetchVulns();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Vulnerability Tracking</h2>
        <p className="text-sm text-slate-400">Import and track authorized OpenVAS / Nmap assessment findings</p>
      </div>

      <form onSubmit={handleImport} className="bg-slate-900 border border-slate-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-5 gap-3">
        <input
          required
          placeholder="Asset (e.g. web-portal-01)"
          value={form.assetName}
          onChange={(e) => setForm({ ...form, assetName: e.target.value })}
          className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm"
        />
        <input
          required
          placeholder="Finding Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm md:col-span-2"
        />
        <select
          value={form.severity}
          onChange={(e) => setForm({ ...form, severity: e.target.value })}
          className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
        <button type="submit" className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-sm font-medium text-white">
          Import Finding
        </button>
      </form>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-800/60 text-slate-300">
            <tr>
              <th className="p-3">Asset</th>
              <th className="p-3">Finding</th>
              <th className="p-3">Severity</th>
              <th className="p-3">Scanner</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {vulns.map((v) => (
              <tr key={v._id}>
                <td className="p-3 font-medium">{v.assetName}</td>
                <td className="p-3">{v.title}</td>
                <td className="p-3"><SeverityBadge severity={v.severity} /></td>
                <td className="p-3">{v.scanner}</td>
                <td className="p-3">
                  <select
                    value={v.status}
                    onChange={(e) => handleStatusChange(v._id, e.target.value)}
                    className="px-2 py-1 rounded bg-slate-950 border border-slate-700 text-xs"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="accepted_risk">Accepted Risk</option>
                    <option value="fixed">Fixed</option>
                    <option value="reopened">Reopened</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
