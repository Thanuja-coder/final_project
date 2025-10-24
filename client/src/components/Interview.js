import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sentiment from 'sentiment';

const Interview = () => {
  const [messages, setMessages] = useState([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [interviewData, setInterviewData] = useState(null);
  const [emotion, setEmotion] = useState('neutral');
  const [confidence, setConfidence] = useState(0.5);
  const [responseScore, setResponseScore] = useState(0);
  const [isInterviewEnded, setIsInterviewEnded] = useState(false);
  
  const recognitionRef = useRef(null);
  const synthesisRef = useRef(null);
  const sentiment = new Sentiment();
  const navigate = useNavigate();

  useEffect(() => {
    // Initialize interview data
    const data = JSON.parse(localStorage.getItem('interviewData'));
    if (!data) {
      navigate('/role-selection');
      return;
    }
    
    setInterviewData(data);
    setMessages([{
      role: 'interviewer',
      content: data.initialMessage,
      timestamp: new Date()
    }]);

    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setCurrentMessage(transcript);
        analyzeEmotion(transcript);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    // Initialize speech synthesis
    synthesisRef.current = window.speechSynthesis;

    // Speak initial message
    setTimeout(() => {
      speakMessage(data.initialMessage);
    }, 1000);

  }, [navigate]);

  const analyzeEmotion = (text) => {
    const result = sentiment.analyze(text);
    const score = result.score;
    
    if (score > 2) {
      setEmotion('confident');
      setConfidence(0.8);
    } else if (score < -2) {
      setEmotion('nervous');
      setConfidence(0.2);
    } else {
      setEmotion('neutral');
      setConfidence(0.5);
    }
  };

  const speakMessage = (text) => {
    if (synthesisRef.current) {
      setIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;
      
      utterance.onend = () => {
        setIsSpeaking(false);
      };
      
      synthesisRef.current.speak(utterance);
    }
  };

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  };

  const sendMessage = async () => {
    if (!currentMessage.trim()) return;

    const userMessage = {
      role: 'candidate',
      content: currentMessage,
      timestamp: new Date(),
      emotion,
      confidence
    };

    setMessages(prev => [...prev, userMessage]);

    try {
      const sessionId = localStorage.getItem('sessionId');
      const response = await axios.post('/api/respond', {
        sessionId,
        userResponse: currentMessage,
        emotion,
        confidence
      });

      if (response.data.success) {
        const interviewerMessage = {
          role: 'interviewer',
          content: response.data.message,
          timestamp: new Date()
        };

        setMessages(prev => [...prev, interviewerMessage]);
        speakMessage(response.data.message);
        
        // Update response score
        if (response.data.responseScore !== undefined) {
          setResponseScore(response.data.responseScore);
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
    }

    setCurrentMessage('');
  };

  const endInterview = async () => {
    setIsInterviewEnded(true);
    
    try {
      const sessionId = localStorage.getItem('sessionId');
      const response = await axios.post('/api/end-interview', { sessionId });
      
      if (response.data.success) {
        localStorage.setItem('interviewResults', JSON.stringify(response.data));
        navigate('/results');
      }
    } catch (error) {
      console.error('Error ending interview:', error);
    }
  };

  const getEmotionColor = () => {
    switch (emotion) {
      case 'confident': return 'text-green-600 bg-green-100';
      case 'nervous': return 'text-red-600 bg-red-100';
      default: return 'text-blue-600 bg-blue-100';
    }
  };

  const getConfidencePercentage = () => {
    return Math.round(confidence * 100);
  };

  const getResponseScoreColor = () => {
    if (responseScore >= 7) return 'text-green-600 bg-green-100';
    if (responseScore >= 4) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  if (!interviewData) {
    return <div className="flex justify-center items-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="text-3xl">{interviewData.personaData.avatar}</div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  Interview with {interviewData.personaData.name}
                </h1>
                <p className="text-sm text-gray-600">{interviewData.personaData.role}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${getEmotionColor()}`}>
                {emotion.charAt(0).toUpperCase() + emotion.slice(1)}
              </div>
              <div className="text-sm text-gray-600">
                Confidence: {getConfidencePercentage()}%
              </div>
              {responseScore > 0 && (
                <div className={`px-3 py-1 rounded-full text-sm font-medium ${getResponseScoreColor()}`}>
                  Response: {responseScore}/10
                </div>
              )}
              <button
                onClick={endInterview}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                End Interview
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* AI Avatar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6 text-center">
              <div className="text-8xl mb-4 float-animation">
                {interviewData.personaData.avatar}
              </div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                {interviewData.personaData.name}
              </h2>
              <p className="text-gray-600 mb-4">{interviewData.personaData.role}</p>
              
              {isSpeaking && (
                <div className="flex justify-center space-x-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                </div>
              )}
              
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">Interview Style</h3>
                <p className="text-sm text-gray-600">{interviewData.personaData.style}</p>
              </div>
            </div>
          </div>

          {/* Chat Interface */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-lg h-96 flex flex-col">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${message.role === 'candidate' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                        message.role === 'candidate'
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-200 text-gray-900'
                      }`}
                    >
                      <p className="text-sm">{message.content}</p>
                      {message.emotion && (
                        <p className="text-xs opacity-75 mt-1">
                          Emotion: {message.emotion} ({Math.round(message.confidence * 100)}%)
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Input Area */}
              <div className="border-t p-4">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={currentMessage}
                    onChange={(e) => {
                      setCurrentMessage(e.target.value);
                      analyzeEmotion(e.target.value);
                    }}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder="Type your response or use voice input..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={isInterviewEnded}
                  />
                  
                  <button
                    onClick={isListening ? stopListening : startListening}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      isListening
                        ? 'bg-red-600 text-white hover:bg-red-700'
                        : 'bg-gray-600 text-white hover:bg-gray-700'
                    }`}
                    disabled={isInterviewEnded}
                  >
                    {isListening ? '🛑' : '🎤'}
                  </button>
                  
                  <button
                    onClick={sendMessage}
                    disabled={!currentMessage.trim() || isInterviewEnded}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Send
                  </button>
                </div>
                
                <div className="mt-2 text-xs text-gray-500">
                  {isListening ? 'Listening... Speak now' : 'Click microphone to use voice input'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Interview;




