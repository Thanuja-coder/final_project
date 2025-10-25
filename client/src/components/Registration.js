import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Registration = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    username: '',
    password: '',
    confirmPassword: ''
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

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post('/api/register', {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        username: formData.username,
        password: formData.password
      });
      
      if (response.data.success) {
        localStorage.setItem('sessionId', response.data.sessionId);
        localStorage.setItem('username', formData.username);
        localStorage.setItem('userData', JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email
        }));
        navigate('/role-selection');
      } else {
        setError(response.data.message || 'Registration failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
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

      <div className="relative max-w-lg w-full space-y-8 animate-slideInUp">
        <div className="bg-[#F0EBD8]/95 backdrop-blur-sm rounded-3xl shadow-2xl p-10 border border-[#0D1321]/20">
          <div className="text-center mb-8">
            <div className="mx-auto h-20 w-20 bg-gradient-to-r from-[#3E5C76] to-[#748CAB] rounded-full flex items-center justify-center shadow-lg transform hover:scale-110 transition-transform duration-300">
              <span className="text-3xl">👤</span>
            </div>
            <h2 className="mt-6 text-4xl font-bold gradient-text">
              Create Your Account
            </h2>
            <p className="mt-3 text-[#0D1321]/80 font-medium">
              Join our AI Interview Assistant platform
            </p>
          </div>
          
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-semibold text-[#0D1321] mb-2">
                    First Name
                  </label>
                  <input
                    id="firstName"
                    name="firstName"
                    type="text"
                    required
                    className="w-full px-4 py-3 border-2 border-[#0D1321]/20 rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3E5C76]/30 focus:border-[#1D2D44] transition-all duration-300 bg-[#F0EBD8]/80 backdrop-blur-sm text-[#0D1321] font-medium placeholder-[#0D1321]/60"
                    placeholder="First name"
                    value={formData.firstName}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label htmlFor="lastName" className="block text-sm font-semibold text-[#0D1321] mb-2">
                    Last Name
                  </label>
                  <input
                    id="lastName"
                    name="lastName"
                    type="text"
                    required
                    className="w-full px-4 py-3 border-2 border-[#0D1321]/20 rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3E5C76]/30 focus:border-[#1D2D44] transition-all duration-300 bg-[#F0EBD8]/80 backdrop-blur-sm text-[#0D1321] font-medium placeholder-[#0D1321]/60"
                    placeholder="Last name"
                    value={formData.lastName}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-[#0D1321] mb-2">
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="w-full px-4 py-3 border-2 border-[#0D1321]/20 rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3E5C76]/30 focus:border-[#1D2D44] transition-all duration-300 bg-white/80 backdrop-blur-sm text-[#0D1321] font-medium placeholder-[#0D1321]/60"
                  placeholder="Email address"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label htmlFor="username" className="block text-sm font-semibold text-[#0D1321] mb-2">
                  Username
                </label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  className="w-full px-4 py-3 border-2 border-[#0D1321]/20 rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3E5C76]/30 focus:border-[#1D2D44] transition-all duration-300 bg-white/80 backdrop-blur-sm text-[#0D1321] font-medium placeholder-[#0D1321]/60"
                  placeholder="Choose a username"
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
                  className="w-full px-4 py-3 border-2 border-[#0D1321]/20 rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3E5C76]/30 focus:border-[#1D2D44] transition-all duration-300 bg-white/80 backdrop-blur-sm text-[#0D1321] font-medium placeholder-[#0D1321]/60"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-semibold text-[#0D1321] mb-2">
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  className="w-full px-4 py-3 border-2 border-[#0D1321]/20 rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3E5C76]/30 focus:border-[#1D2D44] transition-all duration-300 bg-white/80 backdrop-blur-sm text-[#0D1321] font-medium placeholder-[#0D1321]/60"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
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
                className="w-full py-4 px-6 bg-gradient-to-r from-[#3E5C76] to-[#748CAB] text-white rounded-xl hover:from-[#1D2D44] hover:to-[#3E5C76] focus:outline-none focus:ring-4 focus:ring-[#3E5C76]/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 font-semibold text-lg btn-press"
              >
                {loading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Creating Account...</span>
                  </div>
                ) : (
                  'Create Account'
                )}
              </button>
            </div>
            
            <div className="text-center">
              <p className="text-[#0D1321]/80 font-medium">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="font-bold text-[#1D2D44] hover:text-[#0D1321] transition-colors duration-300 underline decoration-2 underline-offset-4"
                >
                  Sign in here
                </button>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Registration;
