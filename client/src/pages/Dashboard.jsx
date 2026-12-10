import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import { RefreshCw } from 'lucide-react';
import api from '../services/api';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchSummary = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dashboard/summary');
      setSummary(res.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  if (loading && !summary) {
    return <div className="text-slate-400">Loading security dashboard...</div>;
  }

  const categoryLabels = summary?.threatsByCategory?.map((c) => c._id) || [];
  const categoryValues = summary?.threatsByCategory?.map((c) => c.count) || [];

  const sevOrder = ['low', 'medium', 'high', 'critical'];
  const sevMap = Object.fromEntries((summary?.severityCounts || []).map((s) => [s._id, s.count]));
  const sevValues = sevOrder.map((s) => sevMap[s] || 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Security Dashboard</h2>
          <p className="text-sm text-slate-400">
            Last refreshed: {summary?.refreshedAt ? new Date(summary.refreshedAt).toLocaleString() : '—'}
          </p>
        </div>
        <button
          onClick={fetchSummary}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/threats" className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-cyan-500/50 transition">
          <p className="text-sm text-slate-400">Total Threats</p>
          <p className="text-3xl font-bold mt-1">{summary?.totalThreats ?? 0}</p>
        </Link>
        <Link to="/incidents" className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-cyan-500/50 transition">
          <p className="text-sm text-slate-400">Active Incidents</p>
          <p className="text-3xl font-bold mt-1 text-amber-400">{summary?.activeIncidents ?? 0}</p>
        </Link>
        <Link to="/threats?severity=critical" className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-cyan-500/50 transition">
          <p className="text-sm text-slate-400">Critical Alerts</p>
          <p className="text-3xl font-bold mt-1 text-red-400">{summary?.criticalAlerts ?? 0}</p>
        </Link>
        <Link to="/vulnerabilities" className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-cyan-500/50 transition">
          <p className="text-sm text-slate-400">Open Vulnerabilities</p>
          <p className="text-3xl font-bold mt-1 text-cyan-400">{summary?.openVulnerabilities ?? 0}</p>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-base font-semibold mb-4">Threat Distribution by Category</h3>
          {categoryLabels.length === 0 ? (
            <p className="text-sm text-slate-400">No threat detections recorded yet. Simulate an attack in Threat Analysis.</p>
          ) : (
            <div className="max-w-xs mx-auto">
              <Doughnut
                data={{
                  labels: categoryLabels,
                  datasets: [
                    {
                      data: categoryValues,
                      backgroundColor: ['#06b6d4', '#f59e0b', '#ef4444', '#8b5cf6', '#10b981', '#ec4899'],
                      borderWidth: 0,
                    },
                  ],
                }}
              />
            </div>
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-base font-semibold mb-4">Severity Comparison</h3>
          <Bar
            data={{
              labels: ['Low', 'Medium', 'High', 'Critical'],
              datasets: [
                {
                  label: 'Detections',
                  data: sevValues,
                  backgroundColor: ['#10b981', '#f59e0b', '#f97316', '#ef4444'],
                },
              ],
            }}
            options={{
              plugins: { legend: { display: false } },
              scales: {
                y: { beginAtZero: true, ticks: { stepSize: 1, color: '#94a3b8' }, grid: { color: '#1e293b' } },
                x: { ticks: { color: '#94a3b8' }, grid: { display: false } },
              },
            }}
          />
        </div>
      </div>
    </div>
  );
}
