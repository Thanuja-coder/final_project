# AI Interview Assistant

A voice-and-text adaptive interview web app that provides personalized interview experiences with AI-powered interviewers.

## Features

- 🎤 **Voice & Text Input**: Accept responses via microphone or text input
- 🤖 **AI Interviewers**: Choose from different interviewer personas (Technical, Behavioral, Executive)
- 😊 **Emotion Detection**: Real-time emotion analysis using Sentiment.js
- 🎯 **Adaptive Questioning**: Questions adapt based on your confidence and emotional state
- 🔊 **Text-to-Speech**: AI interviewer speaks responses using browser TTS
- 📊 **Performance Tracking**: Real-time confidence scoring and performance metrics
- 📈 **Detailed Reports**: Comprehensive end-of-interview assessment with strengths, improvements, and confidence trends

## Tech Stack

- **Frontend**: React + Tailwind CSS
- **Backend**: Node.js + Express
- **AI**: Google Gemini API
- **Voice**: Web Speech APIs (Speech Recognition & Synthesis)
- **Emotion Detection**: Sentiment.js
- **Styling**: Tailwind CSS with custom animations

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Google Gemini API key

### Installation

1. **Clone and install dependencies**:
   ```bash
   npm run install-all
   ```

2. **Set up environment variables**:
   - Copy `server/.env.example` to `server/.env`
   - Add your Gemini API key:
     ```
     GEMINI_API_KEY=your_gemini_api_key_here
     ```

3. **Get Gemini API Key**:
   - Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create a new API key
   - Copy the key to your `.env` file

### Running the Application

1. **Start both frontend and backend**:
   ```bash
   npm run dev
   ```

2. **Or start individually**:
   ```bash
   # Backend only
   npm run server

   # Frontend only (in another terminal)
   npm run client
   ```

3. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend: http://localhost:5000

## Usage

1. **Login**: Use any username/password combination (demo mode)
2. **Select Role**: Choose your desired position (Software Engineer, Data Scientist, etc.)
3. **Choose Interviewer**: Pick an AI interviewer persona
4. **Interview**: Respond via voice or text - the AI adapts based on your confidence
5. **Review Results**: Get detailed feedback and performance metrics

## Interviewer Personas

- **Sarah Chen** (Technical): Senior Software Engineer - Analytical and detail-oriented
- **Marcus Johnson** (Behavioral): HR Director - Warm and supportive, focuses on soft skills
- **Elena Rodriguez** (Executive): VP of Engineering - Strategic and leadership-focused

## Features in Detail

### Voice Integration
- Real-time speech-to-text using Web Speech API
- Text-to-speech for AI interviewer responses
- Microphone permission handling

### Emotion Detection
- Analyzes sentiment of responses in real-time
- Categorizes emotions as: nervous, neutral, confident
- Adapts questioning difficulty based on confidence level

### Performance Tracking
- Real-time confidence scoring (0-100%)
- Emotion trend analysis
- Overall performance rating
- Detailed feedback generation

### Adaptive Interviewing
- Questions become easier if you seem nervous
- More challenging questions when you're confident
- Personalized interviewer tone and style

## Browser Compatibility

- Chrome/Chromium (recommended for best voice support)
- Firefox
- Safari (limited voice support)
- Edge

## Troubleshooting

### Voice Not Working
- Ensure microphone permissions are granted
- Use Chrome for best compatibility
- Check browser console for errors

### API Errors
- Verify Gemini API key is correct
- Check internet connection
- Ensure backend server is running

### Build Issues
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check Node.js version compatibility

## Development

### Project Structure
```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── App.js         # Main app component
│   │   └── index.js       # Entry point
│   └── public/            # Static assets
├── server/                # Node.js backend
│   ├── index.js          # Express server
│   └── package.json      # Backend dependencies
└── package.json          # Root package.json
```

### Key Components
- `Login.js`: Authentication interface
- `RoleSelection.js`: Role and persona selection
- `Interview.js`: Main interview interface with voice/text
- `Results.js`: Performance assessment and feedback

## License

MIT License - feel free to use for hackathons and personal projects!




