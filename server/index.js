const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Store interview sessions in memory (for MVP)
const interviewSessions = new Map();

// Store users in memory (for MVP)
const users = new Map();

// Interview personas
const personas = {
  technical: {
    name: "Sarah Chen",
    role: "Senior Software Engineer",
    style: "Analytical and detail-oriented, asks technical questions and follows up on implementation details",
    avatar: "👩‍💻"
  },
  behavioral: {
    name: "Marcus Johnson",
    role: "HR Director",
    style: "Warm and supportive, focuses on soft skills and behavioral examples",
    avatar: "👨‍💼"
  },
  executive: {
    name: "Elena Rodriguez",
    role: "VP of Engineering",
    style: "Strategic and leadership-focused, asks high-level questions about vision and team management",
    avatar: "👩‍💼"
  }
};

// Routes
app.post('/api/register', (req, res) => {
  const { firstName, lastName, email, username, password } = req.body;
  
  // Validation
  if (!firstName || !lastName || !email || !username || !password) {
    return res.status(400).json({ success: false, message: 'All fields are required' });
  }
  
  if (password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long' });
  }
  
  // Check if user already exists
  if (users.has(username)) {
    return res.status(400).json({ success: false, message: 'Username already exists' });
  }
  
  // Check if email already exists
  const existingUser = Array.from(users.values()).find(user => user.email === email);
  if (existingUser) {
    return res.status(400).json({ success: false, message: 'Email already registered' });
  }
  
  // Create new user
  const userId = Date.now().toString();
  const userData = {
    id: userId,
    firstName,
    lastName,
    email,
    username,
    password, // In production, hash this password
    createdAt: new Date(),
    interviews: []
  };
  
  users.set(username, userData);
  
  // Create session
  const sessionId = Date.now().toString();
  interviewSessions.set(sessionId, {
    username,
    userId,
    userData: {
      firstName,
      lastName,
      email
    },
    startTime: new Date(),
    responses: [],
    emotions: [],
    performance: {
      strengths: [],
      weaknesses: [],
      confidenceTrend: [],
      overallRating: 0
    }
  });
  
  res.json({ 
    success: true, 
    sessionId,
    userData: {
      firstName,
      lastName,
      email
    }
  });
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  
  // Check if user exists
  const user = users.get(username);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid username or password' });
  }
  
  // Check password (in production, use proper password hashing)
  if (user.password !== password) {
    return res.status(401).json({ success: false, message: 'Invalid username or password' });
  }
  
  // Create session
  const sessionId = Date.now().toString();
  interviewSessions.set(sessionId, {
    username,
    userId: user.id,
    userData: {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email
    },
    startTime: new Date(),
    responses: [],
    emotions: [],
    performance: {
      strengths: [],
      weaknesses: [],
      confidenceTrend: [],
      overallRating: 0
    }
  });
  
  res.json({ 
    success: true, 
    sessionId,
    userData: {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email
    }
  });
});

app.get('/api/personas', (req, res) => {
  res.json(personas);
});

app.post('/api/start-interview', async (req, res) => {
  const { sessionId, role, persona } = req.body;
  
  if (!interviewSessions.has(sessionId)) {
    return res.status(404).json({ success: false, message: 'Session not found' });
  }
  
  const session = interviewSessions.get(sessionId);
  session.role = role;
  session.persona = persona;
  session.currentPersona = personas[persona];
  
  try {
    // Mock response for now to test functionality
    const mockQuestions = {
      'software-engineer': [
        "Hello! Welcome to our interview. I'm excited to learn about your background. Can you tell me about a challenging project you've worked on recently?",
        "That's interesting! Can you walk me through your approach to debugging a complex issue?",
        "Great! How do you stay updated with the latest technologies in software development?"
      ],
      'data-scientist': [
        "Hi there! Thanks for joining us today. I'd love to hear about your experience with machine learning. What's the most interesting dataset you've worked with?",
        "Fascinating! Can you explain how you would approach feature selection for a classification problem?",
        "Excellent! How do you handle overfitting in your models?"
      ],
      'product-manager': [
        "Welcome! I'm looking forward to our conversation. Can you tell me about a product you've managed that you're particularly proud of?",
        "That sounds like a great success! How do you prioritize features when resources are limited?",
        "Interesting approach! How do you gather and incorporate user feedback into your product decisions?"
      ]
    };
    
    const question = mockQuestions[role] ? mockQuestions[role][0] : "Hello! Welcome to our interview. Can you tell me about yourself and why you're interested in this position?";
    
    session.messages = [
      { role: 'interviewer', content: question, timestamp: new Date() }
    ];
    session.currentQuestionIndex = 0;
    
    res.json({ 
      success: true, 
      message: question,
      persona: session.currentPersona
    });
  } catch (error) {
    console.error('Error starting interview:', error);
    res.status(500).json({ success: false, message: 'Failed to start interview' });
  }
});

// Response analysis functions
function analyzeResponseQuality(response, role) {
  let score = 0;
  const words = response.toLowerCase().split(' ');
  
  // Technical keywords for different roles
  const technicalKeywords = {
    'software-engineer': ['code', 'programming', 'algorithm', 'database', 'api', 'framework', 'debugging', 'testing', 'git', 'deployment', 'architecture', 'scalability', 'performance', 'security'],
    'data-scientist': ['machine learning', 'algorithm', 'model', 'data', 'analysis', 'statistics', 'python', 'r', 'sql', 'visualization', 'prediction', 'classification', 'regression', 'neural network'],
    'product-manager': ['user', 'strategy', 'roadmap', 'metrics', 'kpi', 'stakeholder', 'market', 'research', 'analytics', 'agile', 'scrum', 'prioritization', 'business', 'value'],
    'designer': ['user experience', 'ui', 'ux', 'design', 'prototype', 'wireframe', 'usability', 'accessibility', 'research', 'testing', 'iteration', 'feedback', 'visual', 'interaction'],
    'marketing': ['campaign', 'analytics', 'seo', 'social media', 'brand', 'conversion', 'roi', 'target audience', 'strategy', 'content', 'email', 'advertising', 'metrics', 'growth']
  };
  
  const keywords = technicalKeywords[role] || technicalKeywords['software-engineer'];
  
  // Check for technical keywords
  keywords.forEach(keyword => {
    if (response.toLowerCase().includes(keyword)) {
      score += 2;
    }
  });
  
  // Length analysis (good responses are usually detailed)
  if (words.length > 50) score += 3;
  else if (words.length > 30) score += 2;
  else if (words.length > 15) score += 1;
  else score -= 1;
  
  // Check for specific examples or numbers
  if (/\d+/.test(response)) score += 2; // Contains numbers
  if (response.includes('example') || response.includes('for instance') || response.includes('specifically')) score += 2;
  
  // Check for problem-solving indicators
  if (response.includes('challenge') || response.includes('problem') || response.includes('issue')) score += 1;
  if (response.includes('solution') || response.includes('approach') || response.includes('method')) score += 2;
  
  // Check for leadership/teamwork indicators
  if (response.includes('team') || response.includes('collaborate') || response.includes('lead')) score += 1;
  
  // Penalize vague responses
  if (response.includes('i think') || response.includes('maybe') || response.includes('probably')) score -= 1;
  if (words.length < 10) score -= 2;
  
  return Math.max(0, Math.min(10, score)); // Clamp between 0-10
}

function generateFollowUpQuestion(userResponse, role, persona, responseScore, questionNumber) {
  const followUpQuestions = {
    'software-engineer': {
      high: [
        "That's an excellent technical example! Can you walk me through the specific algorithms or data structures you used in that project?",
        "Great! How did you handle performance optimization in that solution?",
        "Impressive! What challenges did you face with scalability, and how did you overcome them?"
      ],
      medium: [
        "That's a good start. Can you provide more technical details about the implementation?",
        "Interesting! What specific technologies or frameworks did you use?",
        "Good example. How did you ensure code quality and maintainability?"
      ],
      low: [
        "I'd like to understand more about your technical approach. Can you give me a specific example with more detail?",
        "Let me ask about a different aspect. How do you typically approach debugging complex issues?",
        "Can you walk me through your development process step by step?"
      ]
    },
    'data-scientist': {
      high: [
        "Excellent! Can you explain the mathematical principles behind that approach?",
        "Great work! How did you validate the accuracy of your model?",
        "Impressive! What statistical methods did you use for feature selection?"
      ],
      medium: [
        "Good example. Can you explain more about the data preprocessing steps?",
        "Interesting! What evaluation metrics did you use?",
        "Nice work. How did you handle overfitting in your model?"
      ],
      low: [
        "I'd like to understand more about your data science process. Can you give me a more detailed example?",
        "Let me ask about a different approach. How do you typically clean and prepare data?",
        "Can you explain your methodology for model selection?"
      ]
    },
    'product-manager': {
      high: [
        "Excellent strategic thinking! How did you measure the success of that initiative?",
        "Great approach! What user research methods did you use to validate that decision?",
        "Impressive! How did you prioritize features when resources were limited?"
      ],
      medium: [
        "Good example. Can you tell me more about the user feedback you received?",
        "Interesting! How did you communicate this strategy to stakeholders?",
        "Nice work. What metrics did you use to track progress?"
      ],
      low: [
        "I'd like to understand more about your product management process. Can you give me a more detailed example?",
        "Let me ask about a different aspect. How do you typically conduct user research?",
        "Can you walk me through your approach to feature prioritization?"
      ]
    }
  };
  
  const questions = followUpQuestions[role] || followUpQuestions['software-engineer'];
  let category = 'medium';
  
  if (responseScore >= 7) category = 'high';
  else if (responseScore <= 3) category = 'low';
  
  const availableQuestions = questions[category];
  const randomIndex = Math.floor(Math.random() * availableQuestions.length);
  
  return availableQuestions[randomIndex];
}

app.post('/api/respond', async (req, res) => {
  const { sessionId, userResponse, emotion, confidence } = req.body;
  
  if (!interviewSessions.has(sessionId)) {
    return res.status(404).json({ success: false, message: 'Session not found' });
  }
  
  const session = interviewSessions.get(sessionId);
  
  // Analyze response quality
  const responseScore = analyzeResponseQuality(userResponse, session.role);
  
  // Store user response with analysis
  session.responses.push({
    content: userResponse,
    emotion,
    confidence,
    responseScore,
    timestamp: new Date()
  });
  
  session.emotions.push(emotion);
  session.performance.confidenceTrend.push(confidence);
  
  // Track response scores for final evaluation
  if (!session.performance.responseScores) {
    session.performance.responseScores = [];
  }
  session.performance.responseScores.push(responseScore);
  
  try {
    // Generate adaptive follow-up question
    const questionNumber = session.responses.length;
    let followUpQuestion = generateFollowUpQuestion(
      userResponse, 
      session.role, 
      session.persona, 
      responseScore, 
      questionNumber
    );
    
    // Adapt question tone based on performance
    if (responseScore < 3) {
      followUpQuestion = "I understand this might be challenging. " + followUpQuestion + " Take your time.";
    } else if (responseScore > 7) {
      followUpQuestion = "You're doing excellent! " + followUpQuestion;
    }
    
    // Add to conversation
    session.messages.push(
      { role: 'candidate', content: userResponse, timestamp: new Date() },
      { role: 'interviewer', content: followUpQuestion, timestamp: new Date() }
    );
    
    res.json({ 
      success: true, 
      message: followUpQuestion,
      emotion,
      confidence,
      responseScore
    });
  } catch (error) {
    console.error('Error processing response:', error);
    res.status(500).json({ success: false, message: 'Failed to process response' });
  }
});

app.post('/api/end-interview', async (req, res) => {
  const { sessionId } = req.body;
  
  if (!interviewSessions.has(sessionId)) {
    return res.status(404).json({ success: false, message: 'Session not found' });
  }
  
  const session = interviewSessions.get(sessionId);
  session.endTime = new Date();
  
  try {
    // Calculate realistic performance metrics
    const avgConfidence = session.performance.confidenceTrend.reduce((a, b) => a + b, 0) / session.performance.confidenceTrend.length;
    const avgResponseScore = session.performance.responseScores.reduce((a, b) => a + b, 0) / session.performance.responseScores.length;
    
    // Calculate overall rating based on multiple factors
    let overallRating = 0;
    
    // Response quality (40% weight)
    const responseQualityScore = (avgResponseScore / 10) * 100;
    overallRating += responseQualityScore * 0.4;
    
    // Confidence trend (20% weight)
    const confidenceScore = avgConfidence * 100;
    overallRating += confidenceScore * 0.2;
    
    // Response length analysis (15% weight)
    const avgResponseLength = session.responses.reduce((sum, r) => sum + r.content.split(' ').length, 0) / session.responses.length;
    const lengthScore = Math.min(100, (avgResponseLength / 50) * 100); // Optimal around 50 words
    overallRating += lengthScore * 0.15;
    
    // Technical depth (15% weight)
    const technicalDepthScore = Math.min(100, (session.performance.responseScores.filter(s => s >= 6).length / session.performance.responseScores.length) * 100);
    overallRating += technicalDepthScore * 0.15;
    
    // Consistency (10% weight)
    const responseVariance = session.performance.responseScores.reduce((sum, score) => sum + Math.pow(score - avgResponseScore, 2), 0) / session.performance.responseScores.length;
    const consistencyScore = Math.max(0, 100 - (responseVariance * 10)); // Lower variance = higher consistency
    overallRating += consistencyScore * 0.1;
    
    overallRating = Math.round(Math.max(0, Math.min(100, overallRating)));
    
    // Generate realistic assessment based on actual performance
    let assessment = "";
    let strengths = [];
    let weaknesses = [];
    
    if (overallRating >= 85) {
      assessment = `• Exceptional technical communication with detailed examples and specific metrics
• Strong problem-solving approach demonstrated through concrete solutions
• High confidence and consistency throughout the interview`;
      strengths = ["Excellent technical depth", "Clear communication", "Strong examples"];
      weaknesses = ["Consider more leadership examples"];
    } else if (overallRating >= 70) {
      assessment = `• Good technical knowledge with solid examples and clear explanations
• Effective communication skills with room for more specific details
• Consistent performance with good confidence levels`;
      strengths = ["Solid technical skills", "Good communication", "Consistent responses"];
      weaknesses = ["Add more specific examples", "Include metrics and numbers"];
    } else if (overallRating >= 55) {
      assessment = `• Basic technical understanding with some relevant examples
• Communication is adequate but could be more structured and detailed
• Confidence improved during the interview, showing adaptability`;
      strengths = ["Basic technical knowledge", "Shows improvement", "Willing to learn"];
      weaknesses = ["Need more detailed examples", "Improve technical depth", "Practice structured responses"];
    } else {
      assessment = `• Limited technical examples and vague responses throughout
• Communication lacks structure and specific details
• Low confidence suggests need for more preparation and practice`;
      strengths = ["Shows interest in the role", "Attempts to engage"];
      weaknesses = ["Insufficient technical examples", "Vague responses", "Needs significant preparation"];
    }
    
    // Add specific feedback based on performance metrics
    if (avgResponseScore < 4) {
      weaknesses.push("Focus on providing specific technical examples");
    }
    if (avgResponseLength < 20) {
      weaknesses.push("Elaborate more on your experiences");
    }
    if (technicalDepthScore < 30) {
      weaknesses.push("Include more technical details in responses");
    }
    
    session.performance.assessment = assessment;
    session.performance.overallRating = overallRating;
    session.performance.strengths = strengths;
    session.performance.weaknesses = weaknesses;
    session.performance.detailedMetrics = {
      avgResponseScore: avgResponseScore.toFixed(1),
      avgConfidence: avgConfidence.toFixed(2),
      avgResponseLength: avgResponseLength.toFixed(1),
      technicalDepthScore: technicalDepthScore.toFixed(1),
      consistencyScore: consistencyScore.toFixed(1)
    };
    
    res.json({
      success: true,
      assessment,
      overallRating,
      strengths,
      weaknesses,
      detailedMetrics: session.performance.detailedMetrics,
      sessionData: {
        duration: session.endTime - session.startTime,
        totalQuestions: Math.floor(session.messages.length / 2),
        avgConfidence: avgConfidence.toFixed(2),
        avgResponseScore: avgResponseScore.toFixed(1)
      }
    });
  } catch (error) {
    console.error('Error generating assessment:', error);
    res.status(500).json({ success: false, message: 'Failed to generate assessment' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
