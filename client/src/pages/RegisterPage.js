import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register, loading } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setGeneralError('');
    
    const res = await register({ name, email, password, role });
    if (res.success) {
      navigate('/');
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
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow p-6">
        <h1 className="text-xl font-semibold mb-4">Create account</h1>
        {generalError && <div className="bg-red-50 text-red-700 p-3 rounded mb-3">{generalError}</div>}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <input 
              className={`w-full border rounded px-3 py-2 ${errors.name ? 'border-red-500' : ''}`} 
              placeholder="Name" 
              value={name} 
              onChange={(e)=>setName(e.target.value)} 
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
          </div>
          
          <div>
            <input 
              className={`w-full border rounded px-3 py-2 ${errors.email ? 'border-red-500' : ''}`} 
              placeholder="Email" 
              value={email} 
              onChange={(e)=>setEmail(e.target.value)} 
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
          </div>
          
          <div>
            <input 
              className={`w-full border rounded px-3 py-2 ${errors.password ? 'border-red-500' : ''}`} 
              placeholder="Password" 
              type="password" 
              value={password} 
              onChange={(e)=>setPassword(e.target.value)} 
            />
            <div className="text-xs text-gray-600 mt-1">
              Password must be at least 6 characters with at least one lowercase letter, one uppercase letter, and one number.
            </div>
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
          </div>
          
          <div>
            <select 
              className={`w-full border rounded px-3 py-2 ${errors.role ? 'border-red-500' : ''}`} 
              value={role} 
              onChange={(e)=>setRole(e.target.value)}
            >
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
            </select>
            {errors.role && <p className="text-red-500 text-xs mt-1">{errors.role}</p>}
          </div>
          
          <button disabled={loading} className="w-full bg-gray-900 text-white rounded px-3 py-2">
            {loading ? 'Registering…' : 'Register'}
          </button>
        </form>
        <p className="text-sm mt-3">Have an account? <Link className="underline" to="/login">Login</Link></p>
      </div>
    </div>
  );
};

export default RegisterPage;
