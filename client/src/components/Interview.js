import React, { useState, useEffect, useRef, useCallback } from 'react';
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
  const [speechError, setSpeechError] = useState('');
  
  const recognitionRef = useRef(null);
  const synthesisRef = useRef(null);
  const sentiment = new Sentiment();
  const navigate = useNavigate();

  const analyzeEmotion = useCallback((text) => {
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
  }, []);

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
        setSpeechError('');
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        
        switch (event.error) {
          case 'not-allowed':
            setSpeechError('Microphone permission denied. Please allow microphone access.');
            break;
          case 'no-speech':
            setSpeechError('No speech detected. Please try again.');
            break;
          case 'network':
            setSpeechError('Network error. Please check your connection.');
            break;
          default:
            setSpeechError('Speech recognition error. Please try again.');
        }
      };

      recognitionRef.current.onstart = () => {
        setSpeechError('');
      };
    } else {
      setSpeechError('Speech recognition not supported in this browser.');
    }

    // Initialize speech synthesis
    synthesisRef.current = window.speechSynthesis;

    // Speak initial message
    setTimeout(() => {
      speakMessage(data.initialMessage);
    }, 1000);

  }, [navigate, analyzeEmotion]);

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

  const startListening = async () => {
    if (!recognitionRef.current) {
      setSpeechError('Speech recognition not available.');
      return;
    }

    if (isListening) {
      return;
    }

    try {
      // Request microphone permission
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop()); // Stop the stream immediately
      
      setIsListening(true);
      setSpeechError('');
      recognitionRef.current.start();
    } catch (error) {
      console.error('Microphone permission error:', error);
      setSpeechError('Microphone permission denied. Please allow microphone access in your browser settings.');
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
      case 'confident': return 'text-[#0D1321] bg-gradient-to-r from-[#F0EBD8] to-[#748CAB]';
      case 'nervous': return 'text-white bg-gradient-to-r from-[#0D1321] to-[#1D2D44]';
      default: return 'text-[#0D1321] bg-gradient-to-r from-[#3E5C76] to-[#748CAB]';
    }
  };

  const getConfidencePercentage = () => {
    return Math.round(confidence * 100);
  };

  const getResponseScoreColor = () => {
    if (responseScore >= 7) return 'text-white bg-gradient-to-r from-[#3E5C76] to-[#748CAB]';
    if (responseScore >= 4) return 'text-[#0D1321] bg-gradient-to-r from-[#F0EBD8] to-[#748CAB]';
    return 'text-white bg-gradient-to-r from-[#0D1321] to-[#1D2D44]';
  };

  if (!interviewData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F0EBD8] via-[#748CAB] to-[#3E5C76] flex justify-center items-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#0D1321] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#0D1321] font-semibold text-lg">Loading Interview...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F0EBD8] via-[#748CAB] to-[#3E5C76] relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-10 left-10 w-32 h-32 bg-[#0D1321] rounded-full blur-3xl"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-[#1D2D44] rounded-full blur-2xl"></div>
        <div className="absolute bottom-20 left-1/3 w-40 h-40 bg-[#3E5C76] rounded-full blur-3xl"></div>
      </div>

      {/* Header */}
      <div className="relative bg-[#F0EBD8]/90 backdrop-blur-md shadow-lg border-b border-[#0D1321]/20">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-6">
              <div className="relative">
                <div className="text-5xl transform hover:scale-110 transition-transform duration-300">
                  {interviewData.personaData.avatar}
                </div>
                {isSpeaking && (
                  <div className="absolute -inset-2 bg-[#3E5C76]/30 rounded-full animate-ping"></div>
                )}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-[#0D1321] mb-1">
                  Interview with {interviewData.personaData.name}
                </h1>
                <p className="text-[#1D2D44] font-medium">{interviewData.personaData.role}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className={`px-4 py-2 rounded-full text-sm font-semibold shadow-md transition-all duration-300 ${getEmotionColor()}`}>
                {emotion.charAt(0).toUpperCase() + emotion.slice(1)}
              </div>
              <div className="text-sm text-[#0D1321] font-medium bg-[#F0EBD8]/80 px-3 py-1 rounded-full">
                Confidence: {getConfidencePercentage()}%
              </div>
              {responseScore > 0 && (
                <div className={`px-4 py-2 rounded-full text-sm font-semibold shadow-md transition-all duration-300 ${getResponseScoreColor()}`}>
                  Response: {responseScore}/10
                </div>
              )}
              <button
                onClick={endInterview}
                className="px-6 py-3 bg-gradient-to-r from-[#0D1321] to-[#1D2D44] text-white rounded-xl hover:from-[#1D2D44] hover:to-[#3E5C76] transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 font-semibold"
              >
                End Interview
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="relative max-w-7xl mx-auto px-6 py-12">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* AI Avatar */}
          <div className="lg:col-span-1">
            <div className="bg-[#F0EBD8]/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8 text-center transform hover:scale-105 transition-all duration-500 border border-[#0D1321]/10">
              <div className="relative mb-6">
                <div className="text-9xl mb-4 transform hover:scale-110 transition-transform duration-300">
                  {interviewData.personaData.avatar}
                </div>
                {isSpeaking && (
                  <div className="absolute inset-0 flex justify-center items-center">
                    <div className="flex space-x-2">
                      <div className="w-3 h-3 bg-[#3E5C76] rounded-full animate-bounce"></div>
                      <div className="w-3 h-3 bg-[#1D2D44] rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-3 h-3 bg-[#0D1321] rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    </div>
                  </div>
                )}
              </div>
              
              <h2 className="text-3xl font-bold text-[#0D1321] mb-3">
                {interviewData.personaData.name}
              </h2>
              <p className="text-[#1D2D44] font-semibold text-lg mb-6">{interviewData.personaData.role}</p>
              
              <div className="mt-8 p-6 bg-gradient-to-br from-[#F0EBD8] to-[#748CAB] rounded-xl border border-[#3E5C76]/20">
                <h3 className="font-bold text-[#0D1321] mb-3 text-lg">Interview Style</h3>
                <p className="text-[#0D1321]/80 leading-relaxed">{interviewData.personaData.style}</p>
              </div>
            </div>
          </div>

          {/* Chat Interface */}
          <div className="lg:col-span-2">
            <div className="bg-[#F0EBD8]/95 backdrop-blur-sm rounded-2xl shadow-2xl h-[500px] flex flex-col border border-[#0D1321]/10 overflow-hidden">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-8 space-y-6">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${message.role === 'candidate' ? 'justify-end' : 'justify-start'} animate-fadeIn`}
                    style={{animationDelay: `${index * 0.1}s`}}
                  >
                    <div
                      className={`max-w-sm lg:max-w-lg px-6 py-4 rounded-2xl shadow-lg transform hover:scale-105 transition-all duration-300 ${
                        message.role === 'candidate'
                          ? 'bg-gradient-to-br from-[#0D1321] to-[#1D2D44] text-white'
                          : 'bg-gradient-to-br from-[#F0EBD8] to-[#748CAB] text-[#0D1321] border border-[#3E5C76]/30'
                      }`}
                    >
                      <p className="text-sm leading-relaxed font-medium">{message.content}</p>
                      {message.emotion && (
                        <div className="mt-3 flex items-center space-x-2">
                          <div className={`w-2 h-2 rounded-full ${
                            message.emotion === 'confident' ? 'bg-[#F0EBD8]' :
                            message.emotion === 'nervous' ? 'bg-[#0D1321]' : 'bg-[#1D2D44]'
                          }`}></div>
                          <p className="text-xs opacity-80 font-medium">
                            {message.emotion.charAt(0).toUpperCase() + message.emotion.slice(1)} ({Math.round(message.confidence * 100)}%)
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Input Area */}
              <div className="border-t border-[#0D1321]/20 bg-gradient-to-r from-[#F0EBD8]/50 to-[#748CAB]/50 p-6">
                <div className="flex space-x-4">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={currentMessage}
                      onChange={(e) => {
                        setCurrentMessage(e.target.value);
                        analyzeEmotion(e.target.value);
                      }}
                      onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                      placeholder="Type your response or use voice input..."
                      className="w-full px-6 py-4 border-2 border-[#0D1321]/20 rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3E5C76]/30 focus:border-[#1D2D44] transition-all duration-300 bg-[#F0EBD8]/80 backdrop-blur-sm text-[#0D1321] font-medium placeholder-[#0D1321]/60"
                      disabled={isInterviewEnded}
                    />
                    <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                      <div className="w-2 h-2 bg-[#3E5C76] rounded-full animate-pulse"></div>
                    </div>
                  </div>
                  
                  <button
                    onClick={isListening ? stopListening : startListening}
                    className={`px-6 py-4 rounded-xl transition-all duration-300 shadow-lg transform hover:scale-105 ${
                      isListening
                        ? 'bg-gradient-to-r from-[#0D1321] to-[#1D2D44] text-white animate-pulse shadow-xl'
                        : 'bg-gradient-to-r from-[#3E5C76] to-[#748CAB] text-white hover:from-[#1D2D44] hover:to-[#3E5C76]'
                    }`}
                    disabled={isInterviewEnded}
                    title={isListening ? 'Stop recording' : 'Start voice recording'}
                  >
                    <span className="text-xl">{isListening ? '🛑' : '🎤'}</span>
                  </button>
                  
                  <button
                    onClick={sendMessage}
                    disabled={!currentMessage.trim() || isInterviewEnded}
                    className="px-8 py-4 bg-gradient-to-r from-[#0D1321] to-[#1D2D44] text-white rounded-xl hover:from-[#1D2D44] hover:to-[#3E5C76] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 font-semibold"
                  >
                    Send
                  </button>
                </div>
                
                <div className="mt-4 flex items-center justify-between">
                  <div className="text-sm text-[#0D1321] font-medium">
                    {isListening ? (
                      <div className="flex items-center space-x-3 text-[#1D2D44]">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-[#3E5C76] rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-[#1D2D44] rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                          <div className="w-2 h-2 bg-[#0D1321] rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                        </div>
                        <span>Listening... Speak now</span>
                      </div>
                    ) : (
                      'Click microphone to use voice input'
                    )}
                  </div>
                  
                  {speechError && (
                    <div className="px-4 py-2 bg-gradient-to-r from-red-100 to-red-200 border border-red-300 rounded-lg text-sm text-red-700 font-medium shadow-md animate-fadeIn">
                      {speechError}
                    </div>
                  )}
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




