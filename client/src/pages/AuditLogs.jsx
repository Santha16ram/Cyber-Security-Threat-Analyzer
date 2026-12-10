import { useEffect, useState } from 'react';
import api from '../services/api';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    api.get('/admin/audit-logs').then((res) => setLogs(res.data.data));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Audit Trail</h2>
        <p className="text-sm text-slate-400">Append-only security & administrative action log</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-800/60 text-slate-300">
            <tr>
              <th className="p-3">Timestamp</th>
              <th className="p-3">Actor</th>
              <th className="p-3">Action</th>
              <th className="p-3">Resource</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {logs.map((l) => (
              <tr key={l._id}>
                <td className="p-3 text-slate-400">{new Date(l.timestamp).toLocaleString()}</td>
                <td className="p-3">{l.actorEmail || 'System'}</td>
                <td className="p-3 font-mono text-xs text-cyan-300">{l.action}</td>
                <td className="p-3">{l.resourceType}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
