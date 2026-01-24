#!/bin/bash

# Auto Demo Video Script
# This script automatically runs the demo with pauses for better viewing

echo "=========================================="
echo "  Kwala Gaming Automation - Live Demo"
echo "=========================================="
echo ""
sleep 2

echo "📦 Project Overview:"
echo "- 3 Smart Contracts (Game, Leaderboard, Reward)"
echo "- 4 Kwala Workflows (Automated)"
echo "- 114 Passing Tests"
echo ""
sleep 3

echo "🚀 Deployed on Sepolia Testnet:"
echo "- GameContract: 0xF118Ce0EC1370879D48c4d20e2654904e63c34fD"
echo "- LeaderboardContract: 0x9f0b44f152EdDFB99f0206D2E7E390b5ED69372b"
echo "- RewardContract: 0xC51D76BaD946a13428d4425FE07F3fbc23Af603D"
echo ""
sleep 3

echo "▶️  Running Demo Script..."
echo ""
sleep 2

# Run the actual demo
npx hardhat run scripts/quick-demo.js --network hardhat

echo ""
echo "✅ Demo Complete!"
echo ""
sleep 2

echo "📊 Running Tests..."
echo ""
sleep 1

# Run tests (show first 20 passing)
npm test 2>&1 | head -50

echo ""
echo "=========================================="
echo "  Thank you for watching!"
echo "  GitHub: [Your Repo URL]"
echo "=========================================="

