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
    if (rating >= 80) return 'text-green-600 bg-green-100';
    if (rating >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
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
      return line.replace(/^[•\-\d+\.]\s*/, '').trim();
    });
    return bullets;
  };

  const getDetailedMetrics = () => {
    if (!results.detailedMetrics) return null;
    
    return (
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Breakdown</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Response Quality:</span>
              <span className="font-semibold">{results.detailedMetrics.avgResponseScore}/10</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Avg Confidence:</span>
              <span className="font-semibold">{Math.round(results.detailedMetrics.avgConfidence * 100)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Response Length:</span>
              <span className="font-semibold">{results.detailedMetrics.avgResponseLength} words</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Technical Depth:</span>
              <span className="font-semibold">{results.detailedMetrics.technicalDepthScore}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Consistency:</span>
              <span className="font-semibold">{results.detailedMetrics.consistencyScore}%</span>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Session Statistics</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Duration:</span>
              <span className="font-semibold">{Math.round(results.sessionData.duration / 60000)} min</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Questions:</span>
              <span className="font-semibold">{results.sessionData.totalQuestions}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Avg Response Score:</span>
              <span className="font-semibold">{results.sessionData.avgResponseScore}/10</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Avg Confidence:</span>
              <span className="font-semibold">{Math.round(results.sessionData.avgConfidence * 100)}%</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">No Results Found</h1>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Start New Interview
          </button>
        </div>
      </div>
    );
  }

  const assessmentBullets = parseAssessment(results.assessment);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="mx-auto h-16 w-16 bg-gradient-to-r from-green-500 to-blue-600 rounded-full flex items-center justify-center mb-6">
            <span className="text-2xl">📊</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Interview Complete!
          </h1>
          <p className="text-lg text-gray-600">
            Here's your personalized performance assessment
          </p>
        </div>

        {/* Overall Rating */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <div className="text-center">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Overall Performance</h2>
            <div className="flex justify-center items-center space-x-6">
              <div className={`px-6 py-3 rounded-full text-2xl font-bold ${getRatingColor(results.overallRating)}`}>
                {results.overallRating}%
              </div>
              <div className="text-lg font-semibold text-gray-700">
                {getRatingLabel(results.overallRating)}
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="mt-6 w-full bg-gray-200 rounded-full h-4">
              <div
                className={`h-4 rounded-full transition-all duration-1000 ${
                  results.overallRating >= 80 ? 'bg-green-500' :
                  results.overallRating >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                style={{ width: `${results.overallRating}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Detailed Metrics */}
        {getDetailedMetrics()}

        {/* Assessment */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Performance Assessment</h2>
          
          <div className="space-y-6">
            {assessmentBullets.map((bullet, index) => (
              <div key={index} className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-semibold text-sm">{index + 1}</span>
                </div>
                <p className="text-gray-700 leading-relaxed">{bullet}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Feedback */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Detailed Feedback</h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            {/* Strengths */}
            <div>
              <h3 className="text-lg font-semibold text-green-700 mb-4 flex items-center">
                <span className="mr-2">💪</span>
                Strengths
              </h3>
              <div className="space-y-3">
                {results.strengths && results.strengths.length > 0 ? (
                  results.strengths.map((strength, index) => (
                    <div key={index} className="p-3 bg-green-50 rounded-lg border-l-4 border-green-500">
                      <p className="text-gray-700">{strength}</p>
                    </div>
                  ))
                ) : (
                  <div className="p-3 bg-green-50 rounded-lg border-l-4 border-green-500">
                    <p className="text-gray-700">Shows interest in the role</p>
                  </div>
                )}
              </div>
            </div>

            {/* Areas for Improvement */}
            <div>
              <h3 className="text-lg font-semibold text-orange-700 mb-4 flex items-center">
                <span className="mr-2">🎯</span>
                Areas for Improvement
              </h3>
              <div className="space-y-3">
                {results.weaknesses && results.weaknesses.length > 0 ? (
                  results.weaknesses.map((weakness, index) => (
                    <div key={index} className="p-3 bg-orange-50 rounded-lg border-l-4 border-orange-500">
                      <p className="text-gray-700">{weakness}</p>
                    </div>
                  ))
                ) : (
                  <div className="p-3 bg-orange-50 rounded-lg border-l-4 border-orange-500">
                    <p className="text-gray-700">Continue practicing interview skills</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="text-center space-x-4">
          <button
            onClick={() => navigate('/role-selection')}
            className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Another Interview
          </button>
          
          <button
            onClick={() => {
              localStorage.removeItem('interviewResults');
              localStorage.removeItem('interviewData');
              navigate('/');
            }}
            className="px-8 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            Start Fresh
          </button>
        </div>
      </div>
    </div>
  );
};

export default Results;




