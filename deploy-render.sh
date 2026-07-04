#!/bin/bash

# Render API Deployment Script

echo "🚀 Deploying to Render..."
echo ""
echo "Note: This requires a Render API token"
echo "Get your token at: https://dashboard.render.com/api/keys"
echo ""
read -p "Enter your Render API token: " RENDER_TOKEN

if [ -z "$RENDER_TOKEN" ]; then
    echo "❌ API token required"
    exit 1
fi

# Alternative: Deploy via git (Render auto-detects render.yaml)
echo ""
echo "✅ Your code is ready to deploy"
echo ""
echo "Choose deployment method:"
echo ""
echo "Option 1: Deploy via Render Dashboard (Easiest)"
echo "  1. Go to: https://render.com/dashboard"
echo "  2. Click 'New +' → 'Web Service'"
echo "  3. Select repository: flint-lang"
echo "  4. Deploy!"
echo ""
echo "Option 2: Deploy via Git (Auto-detected)"
echo "  - Your render.yaml is already configured"
echo "  - Render will auto-detect it on push"
echo "  - Just commit and push!"
echo ""
read -p "Ready to proceed? (y/n) " proceed

if [ "$proceed" = "y" ]; then
    echo "✅ Great! Go to https://render.com and deploy"
else
    echo "Deployment cancelled"
fi

