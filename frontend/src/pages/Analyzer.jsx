import React, { useState, useRef } from 'react';
import axios from 'axios';
import ResultCard from '../components/ResultCard';
import { API_BASE } from '../context/AuthContext';

const DEMO_PROFILES = {
  suspicious: {
    name: "Dr. James Wilson",
    age: 42,
    occupation: "Oil Rig Engineer",
    income: "₹25,00,000/month",
    education: "Harvard Medical + MIT Engineering",
    location: "Currently deployed offshore Nigeria",
    bio: "I am a successful doctor and engineer working on offshore oil rig. I am very rich with lot of money. I need urgent help to transfer my funds. I am looking for a life partner who can help me. Please contact me on WhatsApp only +1-555-0123. I cannot video call because camera is broken.",
    contact_info: "WhatsApp only - avoid calling",
    profile_description: "I inherited huge wealth from my late father who was royal family member. I am billionaire looking for honest woman. Send me message URGENTLY as I need to transfer money and need trustworthy partner. We must keep our relationship secret from my family.",
    social_links: "https://bit.ly/getrich-now"
  },
  genuine: {
    name: "Rahul Sharma",
    age: 29,
    occupation: "Software Engineer",
    income: "₹1,20,000/month",
    education: "B.Tech Computer Science, NIT Warangal",
    location: "Hyderabad, Telangana",
    bio: "I am a family-oriented person who values traditional values and respect for elders. I work at a reputed IT company in Hyderabad and enjoy spending time with family. Looking for a life partner with good values who wants to settle down and start a family. Parents are involved in the search.",
    contact_info: "",
    profile_description: "I am a simple, honest person looking for a compatible life partner. I believe in horoscope matching and family values. My parents are actively involved in finding a suitable match. I am a vegetarian and teetotaler. Looking to meet in person with family approval.",
    social_links: ""
  }
};

export default function Analyzer() {
  const [form, setForm] = useState({
    name: '', age: '', occupation: '', income: '',
    education: '', location: '', bio: '',
    contact_info: '', profile_description: '', social_links: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [imageResult, setImageResult] = useState(null);
  const [error, setError] = useState('');
  const [scanId, setScanId] = useState(null);
  const fileRef = useRef();

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const loadDemo = (type) => {
    setForm(DEMO_PROFILES[type]);
    setResult(null);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    setImageResult(null);

    try {
      const payload = { ...form, age: parseInt(form.age) || 0 };
      const res = await axios.post(`${API_BASE}/api/analyze`, payload);
      setResult(res.data.result);
      setScanId(res.data.scan_id);

      // Image analysis if uploaded
      if (imageFile) {
        const imgForm = new FormData();
        imgForm.append('file', imageFile);
        try {
          const imgRes = await axios.post(`${API_BASE}/api/analyze/image`, imgForm, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
          setImageResult(imgRes.data.image_analysis);
        } catch (imgErr) {
          console.warn('Image analysis failed:', imgErr.message);
        }
      }

      // Scroll to result
      setTimeout(() => {
        document.getElementById('result-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 200);
    } catch (err) {
      setError(err.response?.data?.detail || 'Analysis failed. Please check the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleReport = async (id, reason) => {
    try {
      await axios.post(`${API_BASE}/api/report/${id}?reason=${encodeURIComponent(reason)}`);
    } catch (err) {
      console.warn('Report failed:', err.message);
    }
  };

  const InputField = ({ label, name, type = 'text', placeholder, required, half }) => (
    <div className={half ? 'col-span-1' : 'col-span-2'}>
      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
        {label} {required && <span className="text-amber-500">*</span>}
      </label>
      <input
        type={type}
        name={name}
        value={form[name]}
        onChange={handleChange}
        placeholder={placeholder}
        required={required}
        className="input-field"
      />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="mb-10 animate-fade-in">
        <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-full px-4 py-1.5 text-amber-400 text-xs font-semibold mb-4 tracking-wider uppercase">
          🔍 Profile Analyzer
        </div>
        <h1 className="font-display text-4xl font-bold text-white mb-3">Analyze Matrimonial Profile</h1>
        <p className="text-slate-400">Fill in the profile details to get an AI-powered authenticity assessment.</p>

        {/* Demo buttons */}
        <div className="flex gap-3 mt-5 flex-wrap">
          <span className="text-xs text-slate-500 self-center">Try demo:</span>
          <button onClick={() => loadDemo('suspicious')} className="text-xs bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 px-3 py-1.5 rounded-lg transition-colors">
            🚨 Load Suspicious Profile
          </button>
          <button onClick={() => loadDemo('genuine')} className="text-xs bg-green-500/20 border border-green-500/30 text-green-400 hover:bg-green-500/30 px-3 py-1.5 rounded-lg transition-colors">
            ✅ Load Genuine Profile
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-8">
        {/* Form */}
        <div className="lg:col-span-3">
          <form onSubmit={handleSubmit} className="card space-y-6">
            <h3 className="font-display text-xl font-bold text-white border-b border-slate-700 pb-4">
              Profile Information
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <InputField label="Full Name" name="name" placeholder="Enter full name" required />
              <InputField label="Age" name="age" type="number" placeholder="Age" required half />
              <InputField label="Occupation" name="occupation" placeholder="e.g. Software Engineer" required half />
              <InputField label="Monthly Income" name="income" placeholder="e.g. ₹80,000/month" half />
              <InputField label="Education" name="education" placeholder="e.g. B.Tech, MBA" half />
              <InputField label="Location / City" name="location" placeholder="e.g. Hyderabad, Telangana" required />
              <InputField label="Contact Info" name="contact_info" placeholder="Phone, WhatsApp, etc." />
              <InputField label="Social Media Links" name="social_links" placeholder="Instagram, LinkedIn, etc." />
            </div>

            {/* Bio */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Bio / About Me <span className="text-amber-500">*</span>
              </label>
              <textarea
                name="bio"
                value={form.bio}
                onChange={handleChange}
                placeholder="Write the profile bio here..."
                required
                rows={4}
                className="input-field resize-none"
              />
            </div>

            {/* Profile description */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Full Profile Description
              </label>
              <textarea
                name="profile_description"
                value={form.profile_description}
                onChange={handleChange}
                placeholder="Paste the complete profile description or additional details..."
                rows={5}
                className="input-field resize-none"
              />
            </div>

            {/* Image upload */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Profile Photo (optional)
              </label>
              <div
                onClick={() => fileRef.current?.click()}
                className="border-2 border-dashed border-slate-600 hover:border-amber-500/50 rounded-xl p-6 text-center cursor-pointer transition-colors duration-200 group"
              >
                {imagePreview ? (
                  <div className="flex items-center gap-4">
                    <img src={imagePreview} alt="Preview" className="w-16 h-16 rounded-lg object-cover" />
                    <div className="text-left">
                      <p className="text-sm text-slate-300 font-medium">{imageFile?.name}</p>
                      <p className="text-xs text-slate-500">{(imageFile?.size / 1024).toFixed(1)} KB</p>
                    </div>
                    <span className="ml-auto text-xs text-amber-400">Change</span>
                  </div>
                ) : (
                  <>
                    <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">🖼️</div>
                    <p className="text-sm text-slate-400">Click to upload profile photo</p>
                    <p className="text-xs text-slate-600 mt-1">JPG, PNG up to 5MB</p>
                  </>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleImage} className="hidden" />
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400 text-sm animate-fade-in">
                ❌ {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-4 text-base disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Analyzing Profile...
                </>
              ) : (
                <>🛡️ Analyze Profile</>
              )}
            </button>
          </form>
        </div>

        {/* Sidebar tips */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card border-amber-500/20">
            <h4 className="font-display text-lg font-bold text-white mb-4">🧠 How It Works</h4>
            {[
              { step: '01', label: 'Enter Profile Details', desc: 'Fill in the profile data from any matrimonial site' },
              { step: '02', label: 'AI Analysis', desc: 'NLP scans for 50+ red flag patterns and signals' },
              { step: '03', label: 'Get Results', desc: 'Receive a detailed fake score with explanations' },
              { step: '04', label: 'Take Action', desc: 'Report suspicious profiles to protect others' },
            ].map(({ step, label, desc }) => (
              <div key={step} className="flex gap-3 mb-4">
                <span className="font-mono text-xs font-bold text-amber-400 shrink-0 mt-0.5 w-6">{step}</span>
                <div>
                  <div className="text-sm font-semibold text-white">{label}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{desc}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="card">
            <h4 className="text-sm font-semibold text-slate-400 mb-3">🚨 Instant Red Flags</h4>
            {[
              'Requests for money/transfers',
              'Oil rig or military postings',
              'Refuses video calls',
              'Embedded phone numbers in bio',
              'Urgency and pressure language',
              'Unrealistic income/wealth claims',
            ].map((flag, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-slate-400 py-1.5 border-b border-slate-700/50 last:border-0">
                <span className="w-1.5 h-1.5 bg-red-400 rounded-full shrink-0" />
                {flag}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Results */}
      {(result || imageResult) && (
        <div id="result-section" className="mt-12 animate-fade-in">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-px flex-1 bg-slate-700" />
            <h2 className="font-display text-2xl font-bold text-white">Analysis Results</h2>
            <div className="h-px flex-1 bg-slate-700" />
          </div>

          {imageResult && (
            <div className={`card mb-6 border-${imageResult.image_risk === 'High' ? 'red' : imageResult.image_risk === 'Medium' ? 'amber' : 'green'}-500/20`}>
              <h4 className="font-display text-lg font-bold text-white mb-3">🖼️ Image Analysis</h4>
              <div className="flex items-center gap-4">
                {imagePreview && <img src={imagePreview} alt="Profile" className="w-16 h-16 rounded-xl object-cover" />}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      imageResult.image_risk === 'High' ? 'risk-high' : imageResult.image_risk === 'Medium' ? 'risk-medium' : 'risk-low'
                    }`}>
                      {imageResult.image_risk} Risk
                    </span>
                    <span className="text-xs text-slate-500">Image Score: {imageResult.image_score}/100</span>
                  </div>
                  {imageResult.suspicious_indicators?.length > 0 ? (
                    imageResult.suspicious_indicators.map((s, i) => (
                      <p key={i} className="text-xs text-slate-400">⚠️ {s}</p>
                    ))
                  ) : (
                    <p className="text-xs text-green-400">✅ No obvious image red flags detected</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {result && <ResultCard result={result} onReport={handleReport} scanId={scanId} />}
        </div>
      )}
    </div>
  );
}
