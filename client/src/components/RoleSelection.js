import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const RoleSelection = () => {
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedPersona, setSelectedPersona] = useState('');
  const [personas, setPersonas] = useState({});
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPersonas();
    // Get user data from localStorage
    const storedUserData = localStorage.getItem('userData');
    if (storedUserData) {
      setUserData(JSON.parse(storedUserData));
    }
  }, []);

  const fetchPersonas = async () => {
    try {
      const response = await axios.get('/api/personas');
      setPersonas(response.data);
    } catch (error) {
      console.error('Error fetching personas:', error);
    }
  };

  const roles = [
    { id: 'software-engineer', name: 'Software Engineer', description: 'Full-stack development, algorithms, system design' },
    { id: 'data-scientist', name: 'Data Scientist', description: 'Machine learning, statistics, data analysis' },
    { id: 'product-manager', name: 'Product Manager', description: 'Strategy, user research, cross-functional leadership' },
    { id: 'designer', name: 'UX/UI Designer', description: 'User experience, visual design, prototyping' },
    { id: 'marketing', name: 'Marketing Specialist', description: 'Campaigns, analytics, brand management' }
  ];

  const handleStartInterview = async () => {
    if (!selectedRole || !selectedPersona) return;
    
    setLoading(true);
    try {
      const sessionId = localStorage.getItem('sessionId');
      const response = await axios.post('/api/start-interview', {
        sessionId,
        role: selectedRole,
        persona: selectedPersona
      });

      if (response.data.success) {
        localStorage.setItem('interviewData', JSON.stringify({
          role: selectedRole,
          persona: selectedPersona,
          personaData: response.data.persona,
          initialMessage: response.data.message
        }));
        navigate('/interview');
      }
    } catch (error) {
      console.error('Error starting interview:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('sessionId');
    localStorage.removeItem('username');
    localStorage.removeItem('userData');
    localStorage.removeItem('interviewData');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F0EBD8] via-[#748CAB] to-[#3E5C76] py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 left-20 w-40 h-40 bg-[#0D1321] rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-32 h-32 bg-[#1D2D44] rounded-full blur-2xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-[#3E5C76] rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-6xl mx-auto">
        {/* Header with user info */}
        <div className="text-center mb-12 animate-slideInUp">
          <div className="flex justify-between items-center mb-8">
            <div className="text-left">
              {userData && (
                <div className="bg-[#F0EBD8]/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-[#0D1321]/20">
                  <h1 className="text-3xl font-bold gradient-text mb-2">
                    Welcome back, {userData.firstName}!
                  </h1>
                  <p className="text-[#0D1321]/80 font-medium text-lg">Ready for your next interview?</p>
                </div>
              )}
            </div>
            <button
              onClick={handleLogout}
              className="px-6 py-3 text-[#0D1321] hover:text-white border-2 border-[#0D1321] rounded-xl hover:bg-[#0D1321] transition-all duration-300 font-semibold transform hover:scale-105 shadow-lg"
            >
              Logout
            </button>
          </div>
          <div className="bg-[#F0EBD8]/95 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-[#0D1321]/20">
            <h2 className="text-4xl font-bold gradient-text mb-4">
              Choose Your Interview Setup
            </h2>
            <p className="text-[#0D1321]/80 font-medium text-xl">
              Select your desired role and interviewer persona to begin
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Role Selection */}
          <div className="bg-[#F0EBD8]/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-[#0D1321]/20 animate-slideInLeft">
            <div className="flex items-center mb-8">
              <div className="w-12 h-12 bg-gradient-to-r from-[#0D1321] to-[#1D2D44] rounded-full flex items-center justify-center mr-4">
                <span className="text-2xl">🎯</span>
              </div>
              <h2 className="text-3xl font-bold text-[#0D1321]">
                Select Your Role
              </h2>
            </div>
            <div className="space-y-4">
              {roles.map((role, index) => (
                <div
                  key={role.id}
                  className={`p-6 border-2 rounded-xl cursor-pointer transition-all duration-300 transform hover:scale-105 hover-lift ${
                    selectedRole === role.id
                      ? 'border-[#1D2D44] bg-gradient-to-r from-[#F0EBD8] to-[#748CAB] shadow-lg'
                      : 'border-[#0D1321]/20 hover:border-[#1D2D44] bg-[#F0EBD8]/80'
                  }`}
                  onClick={() => setSelectedRole(role.id)}
                  style={{animationDelay: `${index * 0.1}s`}}
                >
                  <h3 className="font-bold text-[#0D1321] text-lg mb-2">{role.name}</h3>
                  <p className="text-[#0D1321]/80 font-medium">{role.description}</p>
                  {selectedRole === role.id && (
                    <div className="mt-3 flex items-center text-[#1D2D44] font-semibold">
                      <span className="mr-2">✓</span>
                      Selected
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Persona Selection */}
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-[#0D1321]/20 animate-slideInRight">
            <div className="flex items-center mb-8">
              <div className="w-12 h-12 bg-gradient-to-r from-[#3E5C76] to-[#748CAB] rounded-full flex items-center justify-center mr-4">
                <span className="text-2xl">👤</span>
              </div>
              <h2 className="text-3xl font-bold text-[#0D1321]">
                Choose Your Interviewer
              </h2>
            </div>
            <div className="space-y-4">
              {Object.entries(personas).map(([key, persona], index) => (
                <div
                  key={key}
                  className={`p-6 border-2 rounded-xl cursor-pointer transition-all duration-300 transform hover:scale-105 hover-lift ${
                    selectedPersona === key
                      ? 'border-[#3E5C76] bg-gradient-to-r from-[#F0EBD8] to-[#748CAB] shadow-lg'
                      : 'border-[#0D1321]/20 hover:border-[#3E5C76] bg-[#F0EBD8]/80'
                  }`}
                  onClick={() => setSelectedPersona(key)}
                  style={{animationDelay: `${index * 0.1}s`}}
                >
                  <div className="flex items-center space-x-4">
                    <div className="text-4xl transform hover:scale-110 transition-transform duration-300">
                      {persona.avatar}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-[#0D1321] text-lg mb-1">{persona.name}</h3>
                      <p className="text-[#1D2D44] font-semibold mb-2">{persona.role}</p>
                      <p className="text-[#0D1321]/70 text-sm">{persona.style}</p>
                      {selectedPersona === key && (
                        <div className="mt-3 flex items-center text-[#3E5C76] font-semibold">
                          <span className="mr-2">✓</span>
                          Selected
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Start Interview Button */}
        <div className="text-center mt-16 animate-fadeIn">
          <div className="bg-[#F0EBD8]/95 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-[#0D1321]/20">
            <button
              onClick={handleStartInterview}
              disabled={!selectedRole || !selectedPersona || loading}
              className="px-12 py-6 bg-gradient-to-r from-[#0D1321] to-[#1D2D44] text-white rounded-2xl text-xl font-bold hover:from-[#1D2D44] hover:to-[#3E5C76] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-2 btn-press"
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-3">
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Starting Interview...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center space-x-3">
                  <span className="text-2xl">🚀</span>
                  <span>Start Interview</span>
                </div>
              )}
            </button>
            
            {(!selectedRole || !selectedPersona) && (
              <div className="mt-6 p-4 bg-gradient-to-r from-[#F0EBD8] to-[#748CAB] rounded-xl border border-[#3E5C76]/30">
                <p className="text-[#0D1321] font-semibold">
                  Please select both a role and interviewer persona to continue
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;




