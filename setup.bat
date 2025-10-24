@echo off
echo 🚀 Setting up AI Interview Assistant...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

echo ✅ Node.js found
node --version

REM Install root dependencies
echo 📦 Installing root dependencies...
call npm install

REM Install server dependencies
echo 📦 Installing server dependencies...
cd server
call npm install
cd ..

REM Install client dependencies
echo 📦 Installing client dependencies...
cd client
call npm install
cd ..

REM Create .env file if it doesn't exist
if not exist server\.env (
    echo 📝 Creating environment file...
    echo PORT=5000 > server\.env
    echo GEMINI_API_KEY=your_gemini_api_key_here >> server\.env
    echo ⚠️  Please update server\.env with your Gemini API key
)

echo 🎉 Setup complete!
echo.
echo Next steps:
echo 1. Get your Gemini API key from: https://makersuite.google.com/app/apikey
echo 2. Update server\.env with your API key
echo 3. Run 'npm run dev' to start the application
echo.
echo Access the app at: http://localhost:3000
pause


