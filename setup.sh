#!/bin/bash
# setup.sh - Initial setup script

echo "🚀 Developer Collaboration Platform - Setup"
echo "==========================================="
echo ""

# Check prerequisites
echo "Checking prerequisites..."

if ! command -v docker &> /dev/null; then
  echo "❌ Docker is not installed"
  exit 1
fi
echo "✅ Docker installed"

if ! command -v docker-compose &> /dev/null; then
  echo "❌ Docker Compose is not installed"
  exit 1
fi
echo "✅ Docker Compose installed"

# Create .env file
if [ ! -f .env ]; then
  echo ""
  echo "Creating .env file..."
  cp .env.example .env
  echo "✅ .env file created (edit it with your values)"
else
  echo "✅ .env file already exists"
fi

# Generate JWT secret if not present
if ! grep -q "JWT_SECRET=.*-" .env; then
  JWT_SECRET=$(openssl rand -base64 32 2>/dev/null || python3 -c "import secrets; print(secrets.token_urlsafe(32))")
  sed -i.bak "s/JWT_SECRET=.*/JWT_SECRET=$JWT_SECRET/" .env
  rm -f .env.bak
  echo "✅ Generated JWT_SECRET"
fi

echo ""
echo "Setup ready! Next steps:"
echo ""
echo "1. Edit .env file with your settings:"
echo "   nano .env"
echo ""
echo "2. Start the application:"
echo "   docker-compose up --build"
echo ""
echo "3. Access the application:"
echo "   Frontend: http://localhost:3000"
echo "   API: http://localhost:3001/api"
echo ""
echo "4. Run tests:"
echo "   bash test-api.sh"
echo ""
echo "Happy coding! 🎉"
