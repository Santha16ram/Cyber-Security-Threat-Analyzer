import { useEffect, useState } from 'react';
import { Play, ShieldAlert } from 'lucide-react';
import api from '../services/api';
import SeverityBadge from '../components/SeverityBadge';

export default function ThreatAnalysis() {
  const [threats, setThreats] = useState([]);
  const [selected, setSelected] = useState(null);
  const [severityFilter, setSeverityFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);

  const fetchThreats = async () => {
    setLoading(true);
    try {
      const params = {};
      if (severityFilter) params.severity = severityFilter;
      const res = await api.get('/threats', { params });
      setThreats(res.data.data.items);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchThreats();
  }, [severityFilter]);

  const handleSimulate = async (scenario) => {
    setSimulating(true);
    try {
      await api.post('/events/simulate', { scenario });
      await fetchThreats();
    } finally {
      setSimulating(false);
    }
  };

  const handleDisposition = async (id, status) => {
    await api.patch(`/threats/${id}`, { status, dispositionNote: `Marked as ${status} by analyst` });
    await fetchThreats();
    if (selected?._id === id) {
      setSelected({ ...selected, status });
    }
  };

  const handleCreateIncident = async (threat) => {
    await api.post('/incidents', {
      title: `${threat.threatType} on ${threat.affectedSystem || threat.sourceIP}`,
      threatIds: [threat._id],
      threatSource: threat.sourceIP,
      affectedAsset: threat.affectedSystem,
      severity: threat.severity,
      priority: threat.severity,
      riskScore: threat.riskScore,
    });
    alert('Incident created successfully! View it in the Incidents tab.');
    await fetchThreats();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Threat Analysis</h2>
          <p className="text-sm text-slate-400">Searchable detections with risk scores and evidence</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleSimulate('brute_force')}
            disabled={simulating}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-sm font-medium text-white disabled:opacity-50"
          >
            <Play className="w-4 h-4" />
            Simulate Brute Force
          </button>
          <button
            onClick={() => handleSimulate('sqli')}
            disabled={simulating}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-sm font-medium text-white disabled:opacity-50"
          >
            <ShieldAlert className="w-4 h-4" />
            Simulate SQLi
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm"
        >
          <option value="">All Severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-800/60 text-slate-300">
            <tr>
              <th className="p-3">Type</th>
              <th className="p-3">Source IP / Indicator</th>
              <th className="p-3">Severity</th>
              <th className="p-3">Risk Score</th>
              <th className="p-3">Status</th>
              <th className="p-3">Detected</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-slate-400">Loading detections...</td>
              </tr>
            ) : threats.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-slate-400">
                  No detections found. Click &ldquo;Simulate Brute Force&rdquo; or &ldquo;Simulate SQLi&rdquo; above to test.
                </td>
              </tr>
            ) : (
              threats.map((t) => (
                <tr
                  key={t._id}
                  onClick={() => setSelected(t)}
                  className="hover:bg-slate-800/40 cursor-pointer transition"
                >
                  <td className="p-3 font-medium">{t.threatType}</td>
                  <td className="p-3 font-mono text-xs">{t.sourceIP || t.indicator || '—'}</td>
                  <td className="p-3"><SeverityBadge severity={t.severity} /></td>
                  <td className="p-3 font-semibold">{t.riskScore}/100</td>
                  <td className="p-3 capitalize">{t.status.replace('_', ' ')}</td>
                  <td className="p-3 text-slate-400">{new Date(t.detectedAt).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="bg-slate-900 border border-cyan-500/40 rounded-xl p-5 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-bold">{selected.threatType} — {selected.detector?.ruleId}</h3>
              <p className="text-sm text-slate-300 mt-1">{selected.description}</p>
            </div>
            <button onClick={() => setSelected(null)} className="text-sm text-slate-400 hover:text-white">Close</button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div><span className="text-slate-400">Affected System:</span> {selected.affectedSystem || '—'}</div>
            <div><span className="text-slate-400">Confidence:</span> {selected.confidence}%</div>
            <div><span className="text-slate-400">Risk Score:</span> {selected.riskScore}/100</div>
            <div><span className="text-slate-400">TI Provider:</span> {selected.enrichment?.provider || 'None'}</div>
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            <button
              onClick={() => handleCreateIncident(selected)}
              className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-sm font-medium text-white"
            >
              Create Incident
            </button>
            <button
              onClick={() => handleDisposition(selected._id, 'confirmed')}
              className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-sm text-white"
            >
              Mark True Positive
            </button>
            <button
              onClick={() => handleDisposition(selected._id, 'false_positive')}
              className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-sm text-white"
            >
              Mark False Positive
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
