import React, { useEffect, useState } from 'react';

const RiskBadge = ({ level }) => {
  const classes = {
    High: 'risk-high',
    Medium: 'risk-medium',
    Low: 'risk-low',
  };
  const icons = { High: '🚨', Medium: '⚠️', Low: '✅' };
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold ${classes[level]}`}>
      {icons[level]} {level} Risk
    </span>
  );
};

const ScoreRing = ({ score }) => {
  const [animated, setAnimated] = useState(0);
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animated / 100) * circumference;

  const color = score >= 65 ? '#ef4444' : score >= 35 ? '#f59e0b' : '#22c55e';

  useEffect(() => {
    const timeout = setTimeout(() => setAnimated(score), 100);
    return () => clearTimeout(timeout);
  }, [score]);

  return (
    <div className="relative w-40 h-40 mx-auto">
      <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
        <circle cx="80" cy="80" r={radius} fill="none" stroke="#1e293b" strokeWidth="12" />
        <circle
          cx="80" cy="80" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold font-mono" style={{ color }}>
          {animated.toFixed(0)}
        </span>
        <span className="text-xs text-slate-400 mt-0.5">Fake Score</span>
      </div>
    </div>
  );
};

const TrustMeter = ({ trustScore }) => {
  const segments = [
    { label: 'Identity', key: 'identity', color: '#3b82f6' },
    { label: 'Financial', key: 'financial', color: '#22c55e' },
    { label: 'Communication', key: 'communication', color: '#a855f7' },
    { label: 'Profile Quality', key: 'profile_quality', color: '#f59e0b' },
  ];

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Trust Score Breakdown</h4>
      {segments.map(({ label, key, color }) => (
        <div key={key}>
          <div className="flex justify-between text-xs text-slate-400 mb-1">
            <span>{label}</span>
            <span className="font-mono">{trustScore[key]}%</span>
          </div>
          <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${trustScore[key]}%`, backgroundColor: color, transitionDelay: '200ms' }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export default function ResultCard({ result, onReport, scanId }) {
  const [reported, setReported] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [showReportForm, setShowReportForm] = useState(false);
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const timeout = setTimeout(() => setAnimatedScore(result.fake_score), 200);
    return () => clearTimeout(timeout);
  }, [result.fake_score]);

  const handleReport = () => {
    if (onReport && reportReason) {
      onReport(scanId, reportReason);
      setReported(true);
      setShowReportForm(false);
    }
  };

  return (
    <div className="animate-slide-up space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <ScoreRing score={result.fake_score} />
          <div className="flex-1 text-center md:text-left">
            <div className="mb-2">
              <RiskBadge level={result.risk_level} />
            </div>
            <h3 className="font-display text-2xl font-bold text-white mt-3 mb-2">Analysis Complete</h3>
            <p className="text-slate-400 text-sm leading-relaxed">{result.summary}</p>
            <div className="mt-4 flex items-center gap-4 text-xs text-slate-500">
              <span>Overall Trust: <span className="font-mono text-slate-300">{result.trust_score?.overall}%</span></span>
              <span>•</span>
              <span>Analyzed: <span className="text-slate-300">{new Date(result.analyzed_at).toLocaleTimeString()}</span></span>
            </div>
          </div>
        </div>

        {/* Score bar */}
        <div className="mt-6">
          <div className="flex justify-between text-xs text-slate-400 mb-2">
            <span>Fake Probability Score</span>
            <span className="font-mono">{result.fake_score}%</span>
          </div>
          <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-1500 ease-out"
              style={{
                width: `${animatedScore}%`,
                background: result.fake_score >= 65
                  ? 'linear-gradient(90deg, #ef4444, #dc2626)'
                  : result.fake_score >= 35
                  ? 'linear-gradient(90deg, #f59e0b, #d97706)'
                  : 'linear-gradient(90deg, #22c55e, #16a34a)',
                transitionDelay: '300ms'
              }}
            />
          </div>
          <div className="flex justify-between text-xs mt-1 text-slate-600">
            <span>Genuine</span><span>Suspicious</span><span>Fake</span>
          </div>
        </div>
      </div>

      {/* Score Breakdown */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Object.entries(result.score_breakdown || {}).map(([key, val]) => {
          const labels = {
            keyword_analysis: 'Keywords',
            pattern_analysis: 'Patterns',
            profile_completeness: 'Completeness',
            legitimacy_bonus: 'Legitimacy'
          };
          const isBonus = key === 'legitimacy_bonus';
          return (
            <div key={key} className={`card p-4 text-center ${isBonus ? 'border-green-500/30' : ''}`}>
              <div className={`text-2xl font-mono font-bold ${isBonus ? 'text-green-400' : 'text-white'}`}>
                {isBonus ? val : `+${val}`}
              </div>
              <div className="text-xs text-slate-500 mt-1">{labels[key]}</div>
            </div>
          );
        })}
      </div>

      {/* Red Flags */}
      <div className="card">
        <h4 className="font-display text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span>🔍</span> Detection Reasons
        </h4>
        <div className="space-y-2">
          {result.reasons?.map((reason, i) => (
            <div key={i} className="flex items-start gap-3 p-3 bg-slate-900/60 rounded-xl text-sm text-slate-300 animate-fade-in"
              style={{ animationDelay: `${i * 80}ms` }}>
              <span className="mt-0.5 shrink-0">{reason.split(' ')[0]}</span>
              <span>{reason.substring(reason.indexOf(' ') + 1)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Trust Meter */}
      {result.trust_score && (
        <div className="card">
          <TrustMeter trustScore={result.trust_score} />
        </div>
      )}

      {/* Recommendations */}
      <div className="card">
        <h4 className="font-display text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span>💡</span> Recommendations
        </h4>
        <div className="space-y-2">
          {result.recommendations?.map((rec, i) => (
            <div key={i} className="text-sm text-slate-300 flex items-start gap-2 p-2"
              style={{ animationDelay: `${i * 60}ms` }}>
              <span className="shrink-0">{rec.split(' ')[0]}</span>
              <span>{rec.substring(rec.indexOf(' ') + 1)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Report Button */}
      <div className="card border-red-500/20">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-semibold text-white">Report this Profile</h4>
            <p className="text-xs text-slate-500 mt-1">Help protect others by reporting suspicious profiles</p>
          </div>
          {!reported ? (
            <button
              onClick={() => setShowReportForm(!showReportForm)}
              className="btn-danger text-sm py-2 px-4"
            >
              🚩 Report Profile
            </button>
          ) : (
            <span className="text-green-400 text-sm font-semibold">✅ Reported</span>
          )}
        </div>

        {showReportForm && !reported && (
          <div className="mt-4 space-y-3 animate-fade-in">
            <textarea
              className="input-field text-sm h-20 resize-none"
              placeholder="Describe why this profile is suspicious..."
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
            />
            <div className="flex gap-2">
              <button onClick={handleReport} disabled={!reportReason} className="btn-danger text-sm py-2 px-4 disabled:opacity-50">
                Submit Report
              </button>
              <button onClick={() => setShowReportForm(false)} className="btn-secondary text-sm py-2 px-4">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
