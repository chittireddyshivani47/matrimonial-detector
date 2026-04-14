import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_BASE, useAuth } from '../context/AuthContext';

const RiskBadge = ({ level }) => {
  const classes = { High: 'risk-high', Medium: 'risk-medium', Low: 'risk-low' };
  const icons = { High: '🚨', Medium: '⚠️', Low: '✅' };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${classes[level]}`}>
      {icons[level]} {level}
    </span>
  );
};

const StatCard = ({ icon, value, label, color }) => (
  <div className="card">
    <div className="flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${color}`}>
        {icon}
      </div>
      <div>
        <div className="text-2xl font-bold font-mono text-white">{value}</div>
        <div className="text-xs text-slate-500">{label}</div>
      </div>
    </div>
  </div>
);

export default function Dashboard() {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedScan, setSelectedScan] = useState(null);
  const [filterRisk, setFilterRisk] = useState('All');

  useEffect(() => {
    fetchData();
  }, [page]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [histRes, statsRes] = await Promise.all([
        axios.get(`${API_BASE}/api/history?page=${page}&limit=10`),
        axios.get(`${API_BASE}/api/stats`)
      ]);
      setHistory(histRes.data.data || []);
      setTotalPages(histRes.data.pages || 1);
      setStats(statsRes.data.stats);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err.message);
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const filtered = filterRisk === 'All'
    ? history
    : history.filter(s => s.result?.risk_level === filterRisk);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="mb-10 animate-fade-in">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="font-display text-4xl font-bold text-white mb-2">
              {user ? `${user.username}'s ` : ''}Dashboard
            </h1>
            <p className="text-slate-400">Track all your profile analysis results in one place</p>
          </div>
          <Link to="/analyze" className="btn-primary py-2.5 px-5 text-sm inline-flex items-center gap-2">
            + New Analysis
          </Link>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-10">
          <StatCard icon="🔍" value={stats.total_scans} label="Total Scans" color="bg-blue-500/20" />
          <StatCard icon="🚨" value={stats.high_risk} label="High Risk" color="bg-red-500/20" />
          <StatCard icon="⚠️" value={stats.medium_risk} label="Medium Risk" color="bg-amber-500/20" />
          <StatCard icon="✅" value={stats.low_risk} label="Low Risk" color="bg-green-500/20" />
          <StatCard icon="📊" value={`${stats.detection_rate}%`} label="Detection Rate" color="bg-purple-500/20" />
        </div>
      )}

      {/* Filter */}
      <div className="flex items-center gap-3 mb-6">
        <span className="text-xs text-slate-500 uppercase tracking-wider">Filter:</span>
        {['All', 'High', 'Medium', 'Low'].map(level => (
          <button
            key={level}
            onClick={() => setFilterRisk(level)}
            className={`text-xs px-3 py-1.5 rounded-full font-semibold transition-colors ${
              filterRisk === level
                ? 'bg-amber-500 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            {level}
          </button>
        ))}
      </div>

      {/* History Table */}
      <div className="card p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-700">
          <h3 className="font-display text-lg font-bold text-white">Scan History</h3>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <svg className="animate-spin w-8 h-8 text-amber-400 mx-auto mb-3" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <p className="text-slate-500 text-sm">Loading your scan history...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="font-display text-xl font-bold text-white mb-2">No Scans Yet</h3>
            <p className="text-slate-400 text-sm mb-6">Start analyzing matrimonial profiles to see results here</p>
            <Link to="/analyze" className="btn-primary py-2.5 px-6 text-sm">Analyze Your First Profile</Link>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-700">
                    {['Profile Name', 'Age', 'Occupation', 'Fake Score', 'Risk Level', 'Scanned At', 'Actions'].map(h => (
                      <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((scan, i) => (
                    <tr key={scan.id || i} className="border-b border-slate-700/50 hover:bg-slate-700/20 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-white">{scan.input?.name || 'N/A'}</td>
                      <td className="px-6 py-4 text-sm text-slate-400">{scan.input?.age}</td>
                      <td className="px-6 py-4 text-sm text-slate-400 max-w-32 truncate">{scan.input?.occupation}</td>
                      <td className="px-6 py-4">
                        <span className={`font-mono text-sm font-bold ${
                          scan.result?.fake_score >= 65 ? 'text-red-400'
                          : scan.result?.fake_score >= 35 ? 'text-amber-400'
                          : 'text-green-400'
                        }`}>
                          {scan.result?.fake_score?.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-6 py-4"><RiskBadge level={scan.result?.risk_level} /></td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {scan.timestamp ? new Date(scan.timestamp).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => setSelectedScan(selectedScan?.id === scan.id ? null : scan)}
                          className="text-xs text-amber-400 hover:text-amber-300 font-medium"
                        >
                          {selectedScan?.id === scan.id ? 'Hide' : 'Details'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="md:hidden divide-y divide-slate-700">
              {filtered.map((scan, i) => (
                <div key={scan.id || i} className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-medium text-white text-sm">{scan.input?.name}</div>
                    <RiskBadge level={scan.result?.risk_level} />
                  </div>
                  <div className="text-xs text-slate-500">{scan.input?.occupation} · Age {scan.input?.age}</div>
                  <div className="flex items-center justify-between mt-2">
                    <span className={`font-mono text-sm font-bold ${
                      scan.result?.fake_score >= 65 ? 'text-red-400' : scan.result?.fake_score >= 35 ? 'text-amber-400' : 'text-green-400'
                    }`}>
                      {scan.result?.fake_score?.toFixed(1)}% fake
                    </span>
                    <button onClick={() => setSelectedScan(selectedScan?.id === scan.id ? null : scan)} className="text-xs text-amber-400">
                      {selectedScan?.id === scan.id ? 'Hide' : 'View Details'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Expanded detail */}
            {selectedScan && (
              <div className="border-t border-slate-700 p-6 bg-slate-900/50 animate-fade-in">
                <h4 className="font-display text-lg font-bold text-white mb-4">Scan Details — {selectedScan.input?.name}</h4>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h5 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Detection Reasons</h5>
                    <div className="space-y-2">
                      {selectedScan.result?.reasons?.map((r, i) => (
                        <div key={i} className="text-sm text-slate-300 bg-slate-800 px-3 py-2 rounded-lg">{r}</div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h5 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Profile Summary</h5>
                    <p className="text-sm text-slate-400 leading-relaxed">{selectedScan.result?.summary}</p>
                    {selectedScan.reported && (
                      <div className="mt-3 text-xs text-red-400 bg-red-500/10 px-3 py-2 rounded-lg border border-red-500/20">
                        🚩 This profile was reported
                        {selectedScan.report_reason && `: "${selectedScan.report_reason}"`}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-slate-700 flex items-center justify-between">
            <span className="text-xs text-slate-500">Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary text-xs py-1.5 px-3 disabled:opacity-40"
              >← Prev</button>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="btn-secondary text-xs py-1.5 px-3 disabled:opacity-40"
              >Next →</button>
            </div>
          </div>
        )}
      </div>

      {/* Tips */}
      {!loading && history.length > 0 && (
        <div className="mt-6 card border-amber-500/20 p-4">
          <p className="text-xs text-slate-400">
            💡 <span className="text-amber-400 font-semibold">Pro Tip:</span> Sign in to save your scan history across devices and sessions. 
            Reported profiles help improve our detection model for everyone.
          </p>
        </div>
      )}
    </div>
  );
}
