import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/login', {
        username: formData.username,
        password: formData.password
      });
      
      if (response.data.success) {
        localStorage.setItem('sessionId', response.data.sessionId);
        localStorage.setItem('username', formData.username);
        localStorage.setItem('userData', JSON.stringify(response.data.userData || {}));
        navigate('/role-selection');
      } else {
        setError('Invalid username or password');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F0EBD8] via-[#748CAB] to-[#3E5C76] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-20 w-40 h-40 bg-[#0D1321] rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-32 h-32 bg-[#1D2D44] rounded-full blur-2xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-[#3E5C76] rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-md w-full space-y-8 animate-slideInUp">
        <div className="bg-[#F0EBD8]/95 backdrop-blur-sm rounded-3xl shadow-2xl p-10 border border-[#0D1321]/20">
          <div className="text-center mb-8">
            <div className="mx-auto h-20 w-20 bg-gradient-to-r from-[#0D1321] to-[#1D2D44] rounded-full flex items-center justify-center shadow-lg transform hover:scale-110 transition-transform duration-300">
              <span className="text-3xl">🎤</span>
            </div>
            <h2 className="mt-6 text-4xl font-bold gradient-text">
              Welcome Back
            </h2>
            <p className="mt-3 text-[#0D1321]/80 font-medium">
              Sign in to continue your interview journey
            </p>
          </div>
          
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-5">
              <div>
                <label htmlFor="username" className="block text-sm font-semibold text-[#0D1321] mb-2">
                  Username
                </label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  className="w-full px-4 py-3 border-2 border-[#0D1321]/20 rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3E5C76]/30 focus:border-[#1D2D44] transition-all duration-300 bg-[#F0EBD8]/80 backdrop-blur-sm text-[#0D1321] font-medium placeholder-[#0D1321]/60"
                  placeholder="Enter your username"
                  value={formData.username}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-[#0D1321] mb-2">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="w-full px-4 py-3 border-2 border-[#0D1321]/20 rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3E5C76]/30 focus:border-[#1D2D44] transition-all duration-300 bg-[#F0EBD8]/80 backdrop-blur-sm text-[#0D1321] font-medium placeholder-[#0D1321]/60"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>
            </div>

            {error && (
              <div className="text-red-700 text-sm text-center bg-gradient-to-r from-red-100 to-red-200 p-4 rounded-xl border border-red-300 shadow-md animate-fadeIn">
                {error}
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 px-6 bg-gradient-to-r from-[#0D1321] to-[#1D2D44] text-white rounded-xl hover:from-[#1D2D44] hover:to-[#3E5C76] focus:outline-none focus:ring-4 focus:ring-[#3E5C76]/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 font-semibold text-lg btn-press"
              >
                {loading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Signing in...</span>
                  </div>
                ) : (
                  'Sign In'
                )}
              </button>
            </div>
            
            <div className="text-center">
              <p className="text-[#0D1321]/80 font-medium">
                New to our platform?{' '}
                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className="font-bold text-[#1D2D44] hover:text-[#0D1321] transition-colors duration-300 underline decoration-2 underline-offset-4"
                >
                  Create an account
                </button>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;




