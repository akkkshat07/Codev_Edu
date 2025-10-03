import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import PublicHeader from '../components/common/PublicHeader';
import { User, Mail, Lock, Eye, EyeOff, UserCheck, GraduationCap, BookOpen } from 'lucide-react';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register, loading, currentUser } = useAuth();
  const { theme } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('student');
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');

  // Redirect if already logged in
  useEffect(() => {
    if (currentUser) {
      navigate('/dashboard');
    }
  }, [currentUser, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setGeneralError('');
    
    const res = await register({ name, email, password, role });
    if (res.success) {
      navigate('/dashboard');
    } else if (res.error) {
      // Check if it's a validation error (contains field-specific errors)
      if (res.error.includes(':')) {
        const errorLines = res.error.split('\n');
        const newErrors = {};
        
        errorLines.forEach(line => {
          const [field, message] = line.split(': ');
          if (field && message) {
            newErrors[field] = message;
          }
        });
        
        setErrors(newErrors);
      } else {
        setGeneralError(res.error);
      }
    }
  };

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/50 via-pink-900/30 to-indigo-900/50"></div>
      <div className="absolute inset-0">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>
      <PublicHeader showBackButton={true} backPath="/" />
      
      <div className="relative pt-16 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-black mb-4 bg-gradient-to-r from-cyan-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
              Create Magic
            </h1>
            <p className="text-xl text-purple-200 font-light">
              Begin your coding journey today
            </p>
          </div>

          {/* Registration Form */}
          <div className="bg-black/50 backdrop-blur-xl border border-purple-500/30 rounded-3xl shadow-2xl shadow-purple-500/20 p-8">
            {generalError && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 p-4 rounded-lg mb-6">
                <p className="text-sm font-medium">{generalError}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-bold mb-3 text-purple-200">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-pink-400" size={18} />
                  <input
                    type="text"
                    required
                    className={`w-full pl-12 pr-4 py-4 rounded-2xl bg-purple-900/30 border border-purple-500/30 text-white placeholder-purple-300 outline-none transition-all duration-300 backdrop-blur-sm ${
                      errors.name 
                        ? 'border-red-400 focus:border-red-400 focus:ring-2 focus:ring-red-400/20' 
                        : 'focus:border-pink-400 focus:ring-2 focus:ring-pink-400/20'
                    }`}
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-sm font-bold mb-3 text-purple-200">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-pink-400" size={18} />
                  <input
                    type="email"
                    required
                    className={`w-full pl-12 pr-4 py-4 rounded-2xl bg-purple-900/30 border border-purple-500/30 text-white placeholder-purple-300 outline-none transition-all duration-300 backdrop-blur-sm ${
                      errors.email 
                        ? 'border-red-400 focus:border-red-400 focus:ring-2 focus:ring-red-400/20' 
                        : 'focus:border-pink-400 focus:ring-2 focus:ring-pink-400/20'
                    }`}
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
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
                    className={`w-full pl-12 pr-14 py-4 rounded-2xl bg-purple-900/30 border border-purple-500/30 text-white placeholder-purple-300 outline-none transition-all duration-300 backdrop-blur-sm ${
                      errors.password 
                        ? 'border-red-400 focus:border-red-400 focus:ring-2 focus:ring-red-400/20' 
                        : 'focus:border-pink-400 focus:ring-2 focus:ring-pink-400/20'
                    }`}
                    placeholder="Create a password"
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
                <div className={`text-xs mt-1 ${errors.password ? 'text-red-400' : 'text-purple-300'}`}>
                  Must be at least 6 characters with uppercase, lowercase, and number
                </div>
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
              </div>

              <div>
                <label className="block text-sm font-bold mb-3 text-purple-200">
                  I am a...
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setRole('student')}
                    className={`p-6 rounded-2xl border-2 transition-all duration-300 group ${
                      role === 'student'
                        ? 'border-cyan-400 bg-cyan-500/10 shadow-lg shadow-cyan-500/25'
                        : 'border-purple-500/30 hover:border-cyan-400/50 bg-purple-900/20'
                    }`}
                  >
                    <GraduationCap className={`w-8 h-8 mx-auto mb-3 group-hover:scale-110 transition-transform ${
                      role === 'student' ? 'text-cyan-400' : 'text-purple-400'
                    }`} />
                    <div className={`text-lg font-bold mb-2 ${
                      role === 'student' ? 'text-cyan-400' : 'text-white'
                    }`}>
                      Student
                    </div>
                    <div className={`text-sm ${
                      role === 'student' ? 'text-cyan-300' : 'text-purple-300'
                    }`}>
                      Learn to code
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('teacher')}
                    className={`p-6 rounded-2xl border-2 transition-all duration-300 group ${
                      role === 'teacher'
                        ? 'border-pink-400 bg-pink-500/10 shadow-lg shadow-pink-500/25'
                        : 'border-purple-500/30 hover:border-pink-400/50 bg-purple-900/20'
                    }`}
                  >
                    <BookOpen className={`w-8 h-8 mx-auto mb-3 group-hover:scale-110 transition-transform ${
                      role === 'teacher' ? 'text-pink-400' : 'text-purple-400'
                    }`} />
                    <div className={`text-lg font-bold mb-2 ${
                      role === 'teacher' ? 'text-pink-400' : 'text-white'
                    }`}>
                      Teacher
                    </div>
                    <div className={`text-sm ${
                      role === 'teacher' ? 'text-pink-300' : 'text-purple-300'
                    }`}>
                      Teach coding
                    </div>
                  </button>
                </div>
                {errors.role && <p className="text-red-500 text-xs mt-1">{errors.role}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 text-white py-4 rounded-2xl font-bold text-lg hover:shadow-2xl hover:shadow-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 flex items-center justify-center border border-cyan-400/30"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                ) : (
                  <UserCheck className="mr-2" size={18} />
                )}
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-purple-300">
                Already have an account?{' '}
                <Link 
                  to="/login" 
                  className="text-cyan-400 hover:text-pink-400 font-bold transition-colors"
                >
                  Sign In
                </Link>
              </p>
            </div>
          </div>

          {/* Features Preview */}
          <div className="mt-8 p-6 rounded-2xl bg-purple-900/30 backdrop-blur-xl border border-purple-500/30">
            <h3 className="text-lg font-bold mb-4 text-cyan-400">
              What you'll get:
            </h3>
            <ul className="text-purple-200 space-y-2">
              <li>• Interactive coding environment</li>
              <li>• Real-time collaboration with classmates</li>
              <li>• Progress tracking and analytics</li>
              <li>• Assignment management system</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
