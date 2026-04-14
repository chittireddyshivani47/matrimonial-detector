import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [form, setForm] = useState({ username: '', email: '', password: '', full_name: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { login, signup, loading } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (mode === 'signup') {
      if (form.password !== form.confirmPassword) return setError('Passwords do not match');
      if (form.password.length < 6) return setError('Password must be at least 6 characters');
      if (!form.username.trim()) return setError('Username is required');

      const res = await signup(form.username, form.email, form.password, form.full_name);
      if (res.success) {
        setSuccess('Account created! Redirecting...');
        setTimeout(() => navigate('/dashboard'), 1200);
      } else {
        setError(res.error);
      }
    } else {
      const res = await login(form.email, form.password);
      if (res.success) {
        setSuccess('Welcome back! Redirecting...');
        setTimeout(() => navigate('/dashboard'), 1000);
      } else {
        setError(res.error);
      }
    }
  };

  const InputField = ({ label, name, type = 'text', placeholder }) => (
    <div>
      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{label}</label>
      <input
        type={type}
        name={name}
        value={form[name]}
        onChange={handleChange}
        placeholder={placeholder}
        required
        className="input-field"
      />
    </div>
  );

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-slide-up">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-3xl mx-auto mb-4 shadow-lg shadow-amber-500/20">
            🛡️
          </div>
          <h1 className="font-display text-3xl font-bold text-white mb-2">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="text-slate-400 text-sm">
            {mode === 'login'
              ? 'Sign in to access your scan history and dashboard'
              : 'Join MatriShield to track your profile analyses'}
          </p>
        </div>

        {/* Tab toggle */}
        <div className="flex bg-slate-800 rounded-xl p-1 mb-6">
          {['login', 'signup'].map(m => (
            <button
              key={m}
              onClick={() => { setMode(m); setError(''); setSuccess(''); }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                mode === m ? 'bg-amber-500 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {m === 'login' ? '🔑 Sign In' : '✨ Sign Up'}
            </button>
          ))}
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <>
                <InputField label="Full Name" name="full_name" placeholder="Your full name" />
                <InputField label="Username" name="username" placeholder="Choose a username" />
              </>
            )}
            <InputField label="Email Address" name="email" type="email" placeholder="your@email.com" />
            <InputField label="Password" name="password" type="password" placeholder="••••••••" />
            {mode === 'signup' && (
              <InputField label="Confirm Password" name="confirmPassword" type="password" placeholder="••••••••" />
            )}

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-red-400 text-sm animate-fade-in">
                ❌ {error}
              </div>
            )}
            {success && (
              <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-3 text-green-400 text-sm animate-fade-in">
                ✅ {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3.5 text-base disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  {mode === 'login' ? 'Signing in...' : 'Creating account...'}
                </>
              ) : (
                mode === 'login' ? '🔑 Sign In' : '✨ Create Account'
              )}
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-slate-700 text-center">
            <span className="text-sm text-slate-500">
              {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
            </span>
            <button
              onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}
              className="text-sm text-amber-400 hover:text-amber-300 font-semibold"
            >
              {mode === 'login' ? 'Sign up free' : 'Sign in'}
            </button>
          </div>
        </div>

        {/* Guest option */}
        <div className="text-center mt-4">
          <Link to="/analyze" className="text-sm text-slate-500 hover:text-slate-400 transition-colors">
            Continue without account →
          </Link>
        </div>

        {/* Benefits */}
        <div className="mt-6 card border-slate-700/50 p-4">
          <p className="text-xs text-slate-500 text-center mb-3 font-semibold uppercase tracking-wider">Why Sign Up?</p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { icon: '📊', text: 'Save scan history' },
              { icon: '🔔', text: 'Threat alerts' },
              { icon: '📈', text: 'Analytics dashboard' },
              { icon: '🛡️', text: 'Priority analysis' },
            ].map(({ icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-xs text-slate-400">
                <span>{icon}</span><span>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
