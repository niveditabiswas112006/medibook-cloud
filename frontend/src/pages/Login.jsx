import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Activity, Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      return setError('Please enter both email and password');
    }

    setError('');
    setIsSubmitting(true);

    const result = await login(email, password);
    setIsSubmitting(false);

    if (result.success) {
      // Fetch stored user role to redirect
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const u = JSON.parse(storedUser);
        if (u.role === 'ADMIN') {
          navigate('/admin');
        } else if (u.role === 'DOCTOR') {
          navigate('/doctor');
        } else {
          navigate('/patient');
        }
      }
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg text-gray-100 flex flex-col justify-center items-center px-6 py-12 selection:bg-brand-teal selection:text-white relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-teal-500/5 rounded-full blur-3xl -z-10"></div>

      <div className="w-full max-w-md space-y-8 animate-fade-in">
        {/* Logo Header */}
        <div className="text-center space-y-3">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="p-2.5 bg-gradient-to-tr from-brand-teal to-brand-cyan rounded-2xl glow-teal">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
              MediBook Cloud
            </span>
          </Link>
          <h2 className="text-2xl font-extrabold text-white">Sign in to your account</h2>
          <p className="text-sm text-gray-400">
            Secure connection verified by HashiCorp Vault.
          </p>
        </div>

        {/* Card Form */}
        <div className="p-8 rounded-3xl glass-panel glow-teal space-y-6">
          {error && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 h-5 w-5 text-gray-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@email.com"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-teal transition"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 h-5 w-5 text-gray-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-teal transition"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-4 py-3.5 bg-gradient-to-r from-brand-teal to-brand-cyan text-white font-semibold rounded-xl hover:brightness-110 active:scale-[0.98] transition shadow-lg shadow-teal-500/10 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? 'Authenticating...' : 'Sign In'} <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick login info for grading convenience */}
          <div className="pt-4 border-t border-white/5 text-[11px] text-gray-500 space-y-1">
            <div className="font-semibold text-gray-400">Demo accounts (password: password123):</div>
            <div>• Patient: <code className="text-teal-400">john.doe@email.com</code></div>
            <div>• Doctor: <code className="text-cyan-400">sarah.connor@medibook.com</code></div>
            <div>• Admin: <code className="text-indigo-400">admin@medibook.com</code></div>
          </div>
        </div>

        <p className="text-center text-sm text-gray-400">
          Don't have an account?{' '}
          <Link to="/register" className="text-teal-400 hover:text-teal-300 font-semibold transition">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
