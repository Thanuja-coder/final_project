import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Results = () => {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const resultsData = localStorage.getItem('interviewResults');
    if (resultsData) {
      setResults(JSON.parse(resultsData));
    }
    setLoading(false);
  }, []);

  const getRatingColor = (rating) => {
    if (rating >= 80) return 'text-white bg-gradient-to-r from-[#3E5C76] to-[#748CAB]';
    if (rating >= 60) return 'text-[#0D1321] bg-gradient-to-r from-[#F0EBD8] to-[#748CAB]';
    return 'text-white bg-gradient-to-r from-[#0D1321] to-[#1D2D44]';
  };

  const getRatingLabel = (rating) => {
    if (rating >= 90) return 'Excellent';
    if (rating >= 80) return 'Very Good';
    if (rating >= 70) return 'Good';
    if (rating >= 60) return 'Fair';
    return 'Needs Improvement';
  };

  const parseAssessment = (assessment) => {
    const lines = assessment.split('\n').filter(line => line.trim());
    const bullets = lines.map(line => {
      // Remove bullet points and numbers
      return line.replace(/^[•\-\d+.]\s*/, '').trim();
    });
    return bullets;
  };

  const getDetailedMetrics = () => {
    if (!results.detailedMetrics) return null;
    
    return (
      <div className="grid lg:grid-cols-2 gap-8 mb-12 animate-slideInUp">
        <div className="bg-[#F0EBD8]/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-[#0D1321]/20">
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-gradient-to-r from-[#0D1321] to-[#1D2D44] rounded-full flex items-center justify-center mr-4">
              <span className="text-2xl">📈</span>
            </div>
            <h3 className="text-2xl font-bold text-[#0D1321]">Performance Breakdown</h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-gradient-to-r from-[#F0EBD8]/50 to-[#748CAB]/50 rounded-xl">
              <span className="text-[#0D1321] font-semibold">Response Quality:</span>
              <span className="font-bold text-[#0D1321] text-lg">{results.detailedMetrics.avgResponseScore}/10</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-gradient-to-r from-[#F0EBD8]/50 to-[#748CAB]/50 rounded-xl">
              <span className="text-[#0D1321] font-semibold">Avg Confidence:</span>
              <span className="font-bold text-[#0D1321] text-lg">{Math.round(results.detailedMetrics.avgConfidence * 100)}%</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-gradient-to-r from-[#F0EBD8]/50 to-[#748CAB]/50 rounded-xl">
              <span className="text-[#0D1321] font-semibold">Response Length:</span>
              <span className="font-bold text-[#0D1321] text-lg">{results.detailedMetrics.avgResponseLength} words</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-gradient-to-r from-[#F0EBD8]/50 to-[#748CAB]/50 rounded-xl">
              <span className="text-[#0D1321] font-semibold">Technical Depth:</span>
              <span className="font-bold text-[#0D1321] text-lg">{results.detailedMetrics.technicalDepthScore}%</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-gradient-to-r from-[#F0EBD8]/50 to-[#748CAB]/50 rounded-xl">
              <span className="text-[#0D1321] font-semibold">Consistency:</span>
              <span className="font-bold text-[#0D1321] text-lg">{results.detailedMetrics.consistencyScore}%</span>
            </div>
          </div>
        </div>
        
        <div className="bg-[#F0EBD8]/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-[#0D1321]/20">
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-gradient-to-r from-[#3E5C76] to-[#748CAB] rounded-full flex items-center justify-center mr-4">
              <span className="text-2xl">⏱️</span>
            </div>
            <h3 className="text-2xl font-bold text-[#0D1321]">Session Statistics</h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-gradient-to-r from-[#F0EBD8]/50 to-[#748CAB]/50 rounded-xl">
              <span className="text-[#0D1321] font-semibold">Duration:</span>
              <span className="font-bold text-[#0D1321] text-lg">{Math.round(results.sessionData.duration / 60000)} min</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-gradient-to-r from-[#F0EBD8]/50 to-[#748CAB]/50 rounded-xl">
              <span className="text-[#0D1321] font-semibold">Questions:</span>
              <span className="font-bold text-[#0D1321] text-lg">{results.sessionData.totalQuestions}</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-gradient-to-r from-[#F0EBD8]/50 to-[#748CAB]/50 rounded-xl">
              <span className="text-[#0D1321] font-semibold">Avg Response Score:</span>
              <span className="font-bold text-[#0D1321] text-lg">{results.sessionData.avgResponseScore}/10</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-gradient-to-r from-[#F0EBD8]/50 to-[#748CAB]/50 rounded-xl">
              <span className="text-[#0D1321] font-semibold">Avg Confidence:</span>
              <span className="font-bold text-[#0D1321] text-lg">{Math.round(results.sessionData.avgConfidence * 100)}%</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F0EBD8] via-[#748CAB] to-[#3E5C76] flex justify-center items-center">
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-[#0D1321] border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
          <p className="text-[#0D1321] font-semibold text-xl">Loading Results...</p>
        </div>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F0EBD8] via-[#748CAB] to-[#3E5C76] flex items-center justify-center">
        <div className="text-center bg-[#F0EBD8]/95 backdrop-blur-sm rounded-3xl p-12 shadow-2xl border border-[#0D1321]/20">
          <div className="w-20 h-20 bg-gradient-to-r from-[#0D1321] to-[#1D2D44] rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-3xl">📊</span>
          </div>
          <h1 className="text-3xl font-bold gradient-text mb-6">No Results Found</h1>
          <button
            onClick={() => navigate('/')}
            className="px-8 py-4 bg-gradient-to-r from-[#0D1321] to-[#1D2D44] text-white rounded-xl hover:from-[#1D2D44] hover:to-[#3E5C76] transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 font-semibold text-lg"
          >
            Start New Interview
          </button>
        </div>
      </div>
    );
  }

  const assessmentBullets = parseAssessment(results.assessment);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F0EBD8] via-[#748CAB] to-[#3E5C76] py-12 px-4 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 left-20 w-40 h-40 bg-[#0D1321] rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-32 h-32 bg-[#1D2D44] rounded-full blur-2xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-[#3E5C76] rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16 animate-slideInUp">
          <div className="bg-[#F0EBD8]/95 backdrop-blur-sm rounded-3xl p-10 shadow-2xl border border-[#0D1321]/20">
            <div className="mx-auto h-24 w-24 bg-gradient-to-r from-[#3E5C76] to-[#748CAB] rounded-full flex items-center justify-center mb-8 shadow-lg transform hover:scale-110 transition-transform duration-300">
              <span className="text-4xl">📊</span>
            </div>
            <h1 className="text-5xl font-bold gradient-text mb-6">
              Interview Complete!
            </h1>
            <p className="text-[#0D1321]/80 font-semibold text-xl">
              Here's your personalized performance assessment
            </p>
          </div>
        </div>

        {/* Overall Rating */}
        <div className="bg-[#F0EBD8]/95 backdrop-blur-sm rounded-2xl shadow-2xl p-10 mb-12 border border-[#0D1321]/20 animate-fadeIn">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-[#0D1321] mb-8">Overall Performance</h2>
            <div className="flex justify-center items-center space-x-8 mb-8">
              <div className={`px-8 py-4 rounded-2xl text-4xl font-bold shadow-lg ${getRatingColor(results.overallRating)}`}>
                {results.overallRating}%
              </div>
              <div className="text-2xl font-bold text-[#0D1321]">
                {getRatingLabel(results.overallRating)}
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full bg-[#0D1321]/20 rounded-full h-6 shadow-inner">
              <div
                className={`h-6 rounded-full transition-all duration-2000 shadow-lg ${
                  results.overallRating >= 80 ? 'bg-gradient-to-r from-[#3E5C76] to-[#748CAB]' :
                  results.overallRating >= 60 ? 'bg-gradient-to-r from-[#F0EBD8] to-[#748CAB]' : 
                  'bg-gradient-to-r from-[#0D1321] to-[#1D2D44]'
                }`}
                style={{ width: `${results.overallRating}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Detailed Metrics */}
        {getDetailedMetrics()}

        {/* Assessment */}
        <div className="bg-[#F0EBD8]/95 backdrop-blur-sm rounded-2xl shadow-2xl p-10 mb-12 border border-[#0D1321]/20 animate-slideInLeft">
          <div className="flex items-center mb-8">
            <div className="w-12 h-12 bg-gradient-to-r from-[#1D2D44] to-[#3E5C76] rounded-full flex items-center justify-center mr-4">
              <span className="text-2xl">📝</span>
            </div>
            <h2 className="text-3xl font-bold text-[#0D1321]">Performance Assessment</h2>
          </div>
          
          <div className="space-y-6">
            {assessmentBullets.map((bullet, index) => (
              <div key={index} className="flex items-start space-x-4 animate-fadeIn" style={{animationDelay: `${index * 0.1}s`}}>
                <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-[#3E5C76] to-[#748CAB] rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-[#0D1321] font-bold text-sm">{index + 1}</span>
                </div>
                <p className="text-[#0D1321]/90 leading-relaxed font-medium text-lg">{bullet}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Feedback */}
        <div className="bg-[#F0EBD8]/95 backdrop-blur-sm rounded-2xl shadow-2xl p-10 mb-12 border border-[#0D1321]/20 animate-slideInRight">
          <div className="flex items-center mb-8">
            <div className="w-12 h-12 bg-gradient-to-r from-[#0D1321] to-[#1D2D44] rounded-full flex items-center justify-center mr-4">
              <span className="text-2xl">💡</span>
            </div>
            <h2 className="text-3xl font-bold text-[#0D1321]">Detailed Feedback</h2>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Strengths */}
            <div>
              <h3 className="text-2xl font-bold text-[#3E5C76] mb-6 flex items-center">
                <span className="mr-3 text-3xl">💪</span>
                Strengths
              </h3>
              <div className="space-y-4">
                {results.strengths && results.strengths.length > 0 ? (
                  results.strengths.map((strength, index) => (
                    <div key={index} className="p-6 bg-gradient-to-r from-[#F0EBD8] to-[#748CAB] rounded-xl border border-[#3E5C76]/30 shadow-lg animate-fadeIn" style={{animationDelay: `${index * 0.1}s`}}>
                      <p className="text-[#0D1321] font-semibold">{strength}</p>
                    </div>
                  ))
                ) : (
                  <div className="p-6 bg-gradient-to-r from-[#F0EBD8] to-[#748CAB] rounded-xl border border-[#3E5C76]/30 shadow-lg">
                    <p className="text-[#0D1321] font-semibold">Shows interest in the role</p>
                  </div>
                )}
              </div>
            </div>

            {/* Areas for Improvement */}
            <div>
              <h3 className="text-2xl font-bold text-[#1D2D44] mb-6 flex items-center">
                <span className="mr-3 text-3xl">🎯</span>
                Areas for Improvement
              </h3>
              <div className="space-y-4">
                {results.weaknesses && results.weaknesses.length > 0 ? (
                  results.weaknesses.map((weakness, index) => (
                    <div key={index} className="p-6 bg-gradient-to-r from-[#F0EBD8]/80 to-[#748CAB]/80 rounded-xl border border-[#1D2D44]/30 shadow-lg animate-fadeIn" style={{animationDelay: `${index * 0.1}s`}}>
                      <p className="text-[#0D1321] font-semibold">{weakness}</p>
                    </div>
                  ))
                ) : (
                  <div className="p-6 bg-gradient-to-r from-[#F0EBD8]/80 to-[#748CAB]/80 rounded-xl border border-[#1D2D44]/30 shadow-lg">
                    <p className="text-[#0D1321] font-semibold">Continue practicing interview skills</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="text-center space-x-6 animate-fadeIn">
          <div className="bg-[#F0EBD8]/95 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-[#0D1321]/20">
            <button
              onClick={() => navigate('/role-selection')}
              className="px-10 py-5 bg-gradient-to-r from-[#0D1321] to-[#1D2D44] text-white rounded-2xl hover:from-[#1D2D44] hover:to-[#3E5C76] transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-2 font-bold text-lg mr-4 btn-press"
            >
              <div className="flex items-center space-x-3">
                <span className="text-2xl">🔄</span>
                <span>Try Another Interview</span>
              </div>
            </button>
            
            <button
              onClick={() => {
                localStorage.removeItem('interviewResults');
                localStorage.removeItem('interviewData');
                navigate('/');
              }}
              className="px-10 py-5 bg-gradient-to-r from-[#3E5C76] to-[#748CAB] text-white rounded-2xl hover:from-[#1D2D44] hover:to-[#3E5C76] transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-2 font-bold text-lg btn-press"
            >
              <div className="flex items-center space-x-3">
                <span className="text-2xl">🏁</span>
                <span>Start Fresh</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Results;




