import React from 'react';
import { Link } from 'react-router-dom';

const Stat = ({ value, label }) => (
  <div className="text-center">
    <div className="font-display text-3xl font-bold gradient-text">{value}</div>
    <div className="text-sm text-slate-500 mt-1">{label}</div>
  </div>
);

const Feature = ({ icon, title, desc }) => (
  <div className="card hover:border-amber-500/30 transition-colors duration-300 group">
    <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-200">{icon}</div>
    <h3 className="font-display text-lg font-bold text-white mb-2">{title}</h3>
    <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
  </div>
);

export default function Home() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      {/* Hero */}
      <div className="text-center mb-20 animate-fade-in">
        <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-full px-4 py-1.5 text-amber-400 text-xs font-semibold mb-6 tracking-wider uppercase">
          <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />
          AI-Powered Protection
        </div>

        <h1 className="font-display text-5xl md:text-7xl font-bold text-white leading-tight mb-6">
          Detect Fake<br />
          <span className="gradient-text italic">Matrimonial</span><br />
          Profiles
        </h1>

        <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
          MatriShield uses advanced NLP and AI to analyze matrimonial profiles, 
          flagging scammers and protecting your family from fraud before it happens.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/analyze" className="btn-primary text-base px-8 py-4 inline-flex items-center gap-2 justify-center">
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" strokeLinecap="round" />
            </svg>
            Analyze a Profile
          </Link>
          <Link to="/dashboard" className="btn-secondary text-base px-8 py-4 inline-flex items-center gap-2 justify-center">
            📊 View Dashboard
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-8 mb-20 card py-8">
        <Stat value="98.4%" label="Detection Accuracy" />
        <Stat value="2.1s" label="Average Scan Time" />
        <Stat value="50+" label="Red Flag Signals" />
      </div>

      {/* Features */}
      <div className="mb-20">
        <h2 className="font-display text-3xl font-bold text-center text-white mb-10">How MatriShield Works</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Feature icon="🔍" title="NLP Analysis" desc="Advanced natural language processing detects suspicious keywords, financial fraud patterns, and romance scam indicators in profile text." />
          <Feature icon="📊" title="Fake Score" desc="Every profile gets a 0–100% fake probability score with a color-coded risk level: Low, Medium, or High." />
          <Feature icon="🛡️" title="Trust Meter" desc="Multi-dimensional trust scoring across identity, financial claims, communication style, and profile quality." />
          <Feature icon="🖼️" title="Image Analysis" desc="Upload profile photos to detect stock images, suspicious file patterns, and metadata anomalies." />
          <Feature icon="📋" title="Explainable AI" desc="Every flag is explained clearly — you know exactly why a profile was marked suspicious, not just that it was." />
          <Feature icon="🚩" title="Report System" desc="Report suspicious profiles with one click. Your reports help train the model and protect the community." />
        </div>
      </div>

      {/* Red flags showcase */}
      <div className="card mb-20">
        <h2 className="font-display text-2xl font-bold text-white mb-6 text-center">Common Red Flags Detected</h2>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
          {[
            { icon: '💸', label: 'Money Transfer Requests' },
            { icon: '🛢️', label: 'Oil Rig / Military Excuses' },
            { icon: '⏰', label: 'Urgency Pressure Tactics' },
            { icon: '📵', label: 'Refuses Video Calls' },
            { icon: '💎', label: 'Unrealistic Income Claims' },
            { icon: '🔒', label: 'Encrypted-Only Contact' },
            { icon: '✈️', label: 'Always "Abroad"' },
            { icon: '🤑', label: 'Foreign Inheritance Claims' },
            { icon: '📷', label: 'Stock/Stolen Photos' },
          ].map(({ icon, label }) => (
            <div key={label} className="flex items-center gap-3 p-3 bg-slate-900/60 rounded-xl text-sm text-slate-300">
              <span className="text-xl">{icon}</span>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="text-center card border-amber-500/20 py-12">
        <h2 className="font-display text-3xl font-bold text-white mb-3">Ready to Protect Your Family?</h2>
        <p className="text-slate-400 mb-8">Analyze any matrimonial profile in seconds — free, instant, no sign-up required.</p>
        <Link to="/analyze" className="btn-primary text-base px-10 py-4 inline-flex items-center gap-2">
          🛡️ Start Analyzing Now
        </Link>
      </div>
    </div>
  );
}
