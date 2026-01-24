# Kwala Gaming Automation

Serverless gaming automation using Kwala workflows for event-driven game mechanics.

## 🚀 Live Deployment

**Landing Page:** https://kwala-gaming-automation-kn1mcnwtv-hles-projects.vercel.app

**Demo Video:** https://www.youtube.com/watch?v=dKxZtkzhK1k

**Network:** Sepolia Testnet

**Contracts:**
- GameContract: [`0xF118Ce0EC1370879D48c4d20e2654904e63c34fD`](https://sepolia.etherscan.io/address/0xF118Ce0EC1370879D48c4d20e2654904e63c34fD)
- LeaderboardContract: [`0x9f0b44f152EdDFB99f0206D2E7E390b5ED69372b`](https://sepolia.etherscan.io/address/0x9f0b44f152EdDFB99f0206D2E7E390b5ED69372b)
- RewardContract: [`0xC51D76BaD946a13428d4425FE07F3fbc23Af603D`](https://sepolia.etherscan.io/address/0xC51D76BaD946a13428d4425FE07F3fbc23Af603D)

## Overview

This project implements automated gaming mechanics using Kwala's serverless workflow platform. It handles reward distribution, leaderboard updates, and achievement tracking without backend infrastructure.

### Features

- Event-driven automation with Kwala workflows
- Smart contract integration for game mechanics
- Automated reward distribution (tokens & NFTs)
- Real-time leaderboard management
- Progressive achievement system

## Project Structure

\`\`\`
kwala-gaming-automation/
├── contracts/          # Smart contracts
├── workflows/          # Kwala workflows
├── scripts/            # Deployment scripts
└── test/              # Test suite
\`\`\`

## Quick Start

\`\`\`bash
npm install
npm test
npm run demo
\`\`\`

## Deployment

\`\`\`bash
npm run deploy:sepolia
npm run verify:sepolia
\`\`\`

## Smart Contracts

- **GameContract** - Player stats and event emission
- **LeaderboardContract** - Rankings management
- **RewardContract** - Token and NFT distribution

## Workflows

- **player-victory-reward.yaml** - Victory rewards
- **quest-completion.yaml** - Quest rewards
- **leaderboard-system.yaml** - Ranking updates
- **achievement-system.yaml** - Achievement tracking

## License

MIT
