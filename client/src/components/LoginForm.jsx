import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeftIcon, EyeIcon, EyeOffIcon, Loader2Icon, ShieldIcon, UserIcon } from 'lucide-react';
import { authAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import LoginLeftSide from './LoginLeftSide';

const LoginForm = ({ role, title, subtitle }) => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await authAPI.login(email, password, role);
      const { token, user } = response.data;
      login(user, token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getRoleIcon = () => {
    if (role === 'admin') {
      return <ShieldIcon size={24} className="text-teal-600" />;
    }
    return <UserIcon size={24} className="text-teal-600" />;
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <LoginLeftSide />
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-gradient-to-br from-white via-teal-50/20 to-cyan-50/20">
        <div className="w-full max-w-md animate-fade-in">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-slate-500 hover:text-teal-600 text-sm mb-8 transition-all duration-200 group"
          >
            <ArrowLeftIcon size={16} className="group-hover:-translate-x-1 transition-transform duration-200" />
            Back to Portals
          </Link>

          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-100 to-cyan-100 flex items-center justify-center">
                {getRoleIcon()}
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">{title}</h1>
                <p className="text-teal-600 text-sm font-medium mt-0.5">
                  {role === 'admin' ? 'Administrator Access' : 'Patient Access'}
                </p>
              </div>
            </div>
            <p className="text-slate-500 text-sm sm:text-base mt-2">{subtitle}</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-rose-50 border-l-4 border-rose-500 text-rose-700 text-sm rounded-lg flex items-start gap-3 shadow-sm">
              <div className="w-2 h-2 rounded-full bg-rose-500 mt-1.5 shrink-0 animate-pulse" />
              <span className="flex-1">{error}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="john@example.com"
                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 bg-slate-50 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg pr-11 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 bg-slate-50 focus:bg-white"
                  placeholder="•••••••••••"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-600 transition-all duration-200"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500" />
                <span className="text-slate-600">Remember me</span>
              </label>
              <a href="#" className="text-teal-600 hover:text-teal-700 font-medium transition-colors">
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-teal-600 to-cyan-600 text-white rounded-lg text-sm font-semibold hover:from-teal-700 hover:to-cyan-700 disabled:opacity-50 transition-all duration-200 shadow-lg shadow-teal-500/25 active:scale-[0.98] flex items-center justify-center gap-2"
            >
              {loading && <Loader2Icon className="animate-spin h-4 w-4" />}
              Sign In
            </button>
          </form>

          <div className="mt-8 text-center text-xs text-slate-400">
            <p>Protected by industry-standard security</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;