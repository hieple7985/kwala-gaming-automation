# Kwala Gaming Automation - Hackathon Submission

## Project Overview

Serverless event-driven gaming automation platform built on Ethereum smart contracts and Kwala workflows.

## Live Links

### 🌐 Landing Page
**URL:** https://kwala-gaming-automation-kn1mcnwtv-hles-projects.vercel.app

### 📹 Demo Video
**YouTube:** https://www.youtube.com/watch?v=dKxZtkzhK1k

### 💻 GitHub Repository
**URL:** https://github.com/hieple7985/kwala-gaming-automation

## Deployed Smart Contracts (Sepolia Testnet)

### GameContract
- **Address:** `0xF118Ce0EC1370879D48c4d20e2654904e63c34fD`
- **Etherscan:** https://sepolia.etherscan.io/address/0xF118Ce0EC1370879D48c4d20e2654904e63c34fD

### LeaderboardContract
- **Address:** `0x9f0b44f152EdDFB99f0206D2E7E390b5ED69372b`
- **Etherscan:** https://sepolia.etherscan.io/address/0x9f0b44f152EdDFB99f0206D2E7E390b5ED69372b

### RewardContract
- **Address:** `0xC51D76BaD946a13428d4425FE07F3fbc23Af603D`
- **Etherscan:** https://sepolia.etherscan.io/address/0xC51D76BaD946a13428d4425FE07F3fbc23Af603D

## Key Features

### 1. Automated Reward Distribution
- Instant token & NFT rewards triggered by on-chain events
- Kwala bot integration for Discord notifications
- Gas-optimized reward distribution

### 2. Real-time Leaderboard System
- Dynamic player ranking with automatic sorting
- Top 10 players tracking
- Event-driven updates

### 3. Quest & Milestone System
- Track quest completion with bonus rewards
- Milestone achievements with progressive rewards
- Automated verification and distribution

### 4. Event-Driven Architecture
- 4 Kwala workflows responding to smart contract events
- Serverless execution for scalability
- Discord bot integration for player engagement

## Technical Stack

- **Smart Contracts:** Solidity 0.8.20
- **Development:** Hardhat
- **Testing:** Chai, Ethers.js (114 passing tests)
- **Automation:** Kwala Serverless Workflows
- **Network:** Ethereum Sepolia Testnet
- **Frontend:** HTML/CSS/JavaScript
- **Deployment:** Vercel

## Project Stats

- **3** Smart Contracts deployed
- **4** Kwala Workflows configured
- **114** Passing tests (100% coverage)
- **Gas Optimized** with 200 runs

## How It Works

1. **Player Action** → Game contract records win/quest/milestone
2. **Event Emission** → Smart contract emits event on-chain
3. **Kwala Workflow** → Serverless workflow detects event
4. **Automated Response** → Rewards distributed, leaderboard updated, Discord notification sent

## Installation & Testing

```bash
# Install dependencies
npm install

# Run tests
npm test

# Deploy to Sepolia
npm run deploy:sepolia
```

## Documentation

Full documentation available in the GitHub repository:
- Smart contract architecture
- Kwala workflow configuration
- Deployment guide
- Testing guide

## Team

Built for DoraHacks Kwala Hacker House Hackathon

## License

MIT License

