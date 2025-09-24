import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const res = await login({ email, password });
    if (res.success) {
      navigate('/');
    } else if (res.error) {
      setError(res.error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow p-6">
        <h1 className="text-xl font-semibold mb-4">Login</h1>
        {error && <div className="bg-red-50 text-red-700 p-3 rounded mb-3">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-3">
          <input className="w-full border rounded px-3 py-2" placeholder="Email" value={email} onChange={(e)=>setEmail(e.target.value)} />
          <input className="w-full border rounded px-3 py-2" placeholder="Password" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} />
          <div className="text-xs text-gray-600">
            Remember: Password must contain at least one lowercase letter, one uppercase letter, and one number.
          </div>
          <button disabled={loading} className="w-full bg-gray-900 text-white rounded px-3 py-2">{loading ? 'Logging in…' : 'Login'}</button>
        </form>
        <p className="text-sm mt-3">No account? <Link className="underline" to="/register">Register</Link></p>
      </div>
    </div>
  );
};

export default LoginPage;
