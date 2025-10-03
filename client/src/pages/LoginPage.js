import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import PublicHeader from '../components/common/PublicHeader';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, loading, currentUser } = useAuth();
  const { theme } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  // Redirect if already logged in
  useEffect(() => {
    if (currentUser) {
      navigate('/dashboard');
    }
  }, [currentUser, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const res = await login({ email, password });
    if (res.success) {
      navigate('/dashboard');
    } else if (res.error) {
      setError(res.error);
    }
  };

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/50 via-pink-900/30 to-indigo-900/50"></div>
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>
      <PublicHeader showBackButton={true} backPath="/" />
      
      <div className="relative pt-16 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-black mb-4 bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Welcome Back
            </h1>
            <p className="text-xl text-purple-200 font-light">
              Continue your coding magic
            </p>
          </div>

          {/* Login Form */}
          <div className="bg-black/50 backdrop-blur-xl border border-purple-500/30 rounded-3xl shadow-2xl shadow-purple-500/20 p-8">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 p-4 rounded-lg mb-6">
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-bold mb-3 text-purple-200">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-pink-400" size={18} />
                  <input
                    type="email"
                    required
                    className="w-full pl-12 pr-4 py-4 rounded-2xl bg-purple-900/30 border border-purple-500/30 text-white placeholder-purple-300 focus:border-pink-400 focus:ring-2 focus:ring-pink-400/20 outline-none transition-all duration-300 backdrop-blur-sm"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold mb-3 text-purple-200">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-pink-400" size={18} />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    className="w-full pl-12 pr-14 py-4 rounded-2xl bg-purple-900/30 border border-purple-500/30 text-white placeholder-purple-300 focus:border-pink-400 focus:ring-2 focus:ring-pink-400/20 outline-none transition-all duration-300 backdrop-blur-sm"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-purple-400 hover:text-pink-400 transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg`}>
                <strong>Password requirements:</strong> Must contain at least one lowercase letter, one uppercase letter, and one number.
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 text-white py-4 rounded-2xl font-bold text-lg hover:shadow-2xl hover:shadow-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 flex items-center justify-center border border-pink-400/30"
              >
                {loading ? (
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                ) : (
                  <ArrowRight className="mr-3" size={20} />
                )}
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-purple-300">
                Don't have an account?{' '}
                <Link 
                  to="/register" 
                  className="text-pink-400 hover:text-cyan-400 font-bold transition-colors"
                >
                  Create Account
                </Link>
              </p>
            </div>
          </div>

          {/* Demo Accounts Info */}
          <div className="mt-8 p-6 rounded-2xl bg-purple-900/30 backdrop-blur-xl border border-purple-500/30">
            <h3 className="text-lg font-bold mb-4 text-pink-400">
              Demo Accounts
            </h3>
            <div className="space-y-2 text-purple-200">
              <p><span className="text-cyan-400 font-bold">Teacher:</span> teacher@demo.com / Teacher123</p>
              <p><span className="text-pink-400 font-bold">Student:</span> student@demo.com / Student123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
