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
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header with user info */}
        <div className="text-center mb-8">
          <div className="flex justify-between items-center mb-6">
            <div className="text-left">
              {userData && (
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    Welcome back, {userData.firstName}!
                  </h1>
                  <p className="text-gray-600">Ready for your next interview?</p>
                </div>
              )}
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Logout
            </button>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Choose Your Interview Setup
          </h2>
          <p className="text-lg text-gray-600">
            Select your desired role and interviewer persona to begin
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Role Selection */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              🎯 Select Your Role
            </h2>
            <div className="space-y-4">
              {roles.map((role) => (
                <div
                  key={role.id}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedRole === role.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedRole(role.id)}
                >
                  <h3 className="font-semibold text-gray-900">{role.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">{role.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Persona Selection */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              👤 Choose Your Interviewer
            </h2>
            <div className="space-y-4">
              {Object.entries(personas).map(([key, persona]) => (
                <div
                  key={key}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedPersona === key
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedPersona(key)}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{persona.avatar}</span>
                    <div>
                      <h3 className="font-semibold text-gray-900">{persona.name}</h3>
                      <p className="text-sm text-gray-600">{persona.role}</p>
                      <p className="text-xs text-gray-500 mt-1">{persona.style}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Start Interview Button */}
        <div className="text-center mt-12">
          <button
            onClick={handleStartInterview}
            disabled={!selectedRole || !selectedPersona || loading}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105"
          >
            {loading ? 'Starting Interview...' : 'Start Interview'}
          </button>
          
          {(!selectedRole || !selectedPersona) && (
            <p className="text-sm text-gray-500 mt-4">
              Please select both a role and interviewer persona to continue
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;




