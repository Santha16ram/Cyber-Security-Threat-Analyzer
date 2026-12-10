import { useEffect, useState } from 'react';
import api from '../services/api';
import SeverityBadge from '../components/SeverityBadge';

const STATUS_OPTIONS = ['new', 'triage', 'investigating', 'escalated', 'resolved', 'closed', 'reopened'];

export default function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState('');
  const [newStatus, setNewStatus] = useState('');

  const fetchIncidents = async () => {
    const res = await api.get('/incidents');
    setIncidents(res.data.data);
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selected) return;
    const res = await api.patch(`/incidents/${selected._id}`, {
      responseStatus: newStatus || selected.responseStatus,
      note,
    });
    setSelected(res.data.data);
    setNote('');
    await fetchIncidents();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Incident Management</h2>
        <p className="text-sm text-slate-400">Track ownership, investigation notes, escalation, and resolution</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-800/60 text-slate-300">
            <tr>
              <th className="p-3">Title</th>
              <th className="p-3">Severity</th>
              <th className="p-3">Status</th>
              <th className="p-3">Analyst</th>
              <th className="p-3">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {incidents.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-center text-slate-400">
                  No incidents yet. Create one from Threat Analysis.
                </td>
              </tr>
            ) : (
              incidents.map((inc) => (
                <tr
                  key={inc._id}
                  onClick={() => {
                    setSelected(inc);
                    setNewStatus(inc.responseStatus);
                  }}
                  className="hover:bg-slate-800/40 cursor-pointer"
                >
                  <td className="p-3 font-medium">{inc.title}</td>
                  <td className="p-3"><SeverityBadge severity={inc.severity} /></td>
                  <td className="p-3 capitalize">{inc.responseStatus}</td>
                  <td className="p-3 text-slate-300">{inc.analystId?.name || 'Unassigned'}</td>
                  <td className="p-3 text-slate-400">{new Date(inc.createdAt).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="bg-slate-900 border border-cyan-500/40 rounded-xl p-5 space-y-4">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-lg font-bold">{selected.title}</h3>
              <p className="text-xs text-slate-400">Asset: {selected.affectedAsset || '—'} | Source: {selected.threatSource || '—'}</p>
            </div>
            <button onClick={() => setSelected(null)} className="text-sm text-slate-400 hover:text-white">Close</button>
          </div>

          <form onSubmit={handleUpdate} className="flex flex-wrap gap-3 items-end">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Status</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm capitalize"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs text-slate-400 mb-1">Investigation Note</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Document findings, escalation reason, or resolution..."
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm"
              />
            </div>
            <button type="submit" className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-sm font-medium text-white">
              Update Incident
            </button>
          </form>

          <div>
            <h4 className="text-sm font-semibold mb-2">Timeline</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {selected.timeline?.map((entry, idx) => (
                <div key={idx} className="text-xs bg-slate-950 p-2.5 rounded border border-slate-800">
                  <span className="font-semibold text-cyan-400">{entry.action}</span> by {entry.actorName || 'System'} —{' '}
                  <span className="text-slate-400">{new Date(entry.timestamp).toLocaleString()}</span>
                  {entry.note && <p className="text-slate-300 mt-1">{entry.note}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
