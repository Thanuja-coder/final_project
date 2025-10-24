#!/bin/bash

echo "🚀 Setting up AI Interview Assistant..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js found: $(node --version)"

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Install server dependencies
echo "📦 Installing server dependencies..."
cd server && npm install && cd ..

# Install client dependencies
echo "📦 Installing client dependencies..."
cd client && npm install && cd ..

# Create .env file if it doesn't exist
if [ ! -f server/.env ]; then
    echo "📝 Creating environment file..."
    cat > server/.env << EOL
PORT=5000
GEMINI_API_KEY=your_gemini_api_key_here
EOL
    echo "⚠️  Please update server/.env with your Gemini API key"
fi

echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Get your Gemini API key from: https://makersuite.google.com/app/apikey"
echo "2. Update server/.env with your API key"
echo "3. Run 'npm run dev' to start the application"
echo ""
echo "Access the app at: http://localhost:3000"



