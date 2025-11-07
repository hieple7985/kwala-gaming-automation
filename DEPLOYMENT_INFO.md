# Deployment Information

## Network
Sepolia Testnet

## Deployed Contracts

### GameContract
- **Address:** `0xF118Ce0EC1370879D48c4d20e2654904e63c34fD`
- **Etherscan:** https://sepolia.etherscan.io/address/0xF118Ce0EC1370879D48c4d20e2654904e63c34fD
- **Functions:**
  - `playerWon(address player, uint256 points)` - Record player victory
  - `questCompleted(address player, uint256 questId, uint256 reward)` - Track quest completion
  - `milestoneReached(address player, string milestone)` - Record achievement milestones
  - `getPlayerStats(address player)` - Get player statistics

### LeaderboardContract
- **Address:** `0x9f0b44f152EdDFB99f0206D2E7E390b5ED69372b`
- **Etherscan:** https://sepolia.etherscan.io/address/0x9f0b44f152EdDFB99f0206D2E7E390b5ED69372b
- **Functions:**
  - `updatePlayerRank(address player, uint256 score)` - Update player ranking
  - `getTopPlayers(uint256 count)` - Get top N players
  - `getPlayerRank(address player)` - Get player's current rank
  - `getPlayerScore(address player)` - Get player's score

### RewardContract
- **Address:** `0xC51D76BaD946a13428d4425FE07F3fbc23Af603D`
- **Etherscan:** https://sepolia.etherscan.io/address/0xC51D76BaD946a13428d4425FE07F3fbc23Af603D
- **Functions:**
  - `distributeTokenReward(address player, uint256 amount, string reason)` - Distribute token rewards
  - `mintNFTReward(address player, string rewardType)` - Mint NFT rewards
  - `getPlayerRewards(address player)` - Get player's total rewards
  - `getRewardHistory()` - Get full reward history

## Deployment Details

- **Deployer Address:** `0x0bb37A89207bf524b9d482624971B8A5EE08Da85`
- **Deployment Date:** November 7, 2025
- **Network:** Sepolia Testnet
- **Chain ID:** 11155111

## Verification

To verify contracts on Etherscan:
```bash
npx hardhat verify --network sepolia 0xF118Ce0EC1370879D48c4d20e2654904e63c34fD
npx hardhat verify --network sepolia 0x9f0b44f152EdDFB99f0206D2E7E390b5ED69372b
npx hardhat verify --network sepolia 0xC51D76BaD946a13428d4425FE07F3fbc23Af603D
```

## Testing Deployed Contracts

```bash
npm run test:deployed:sepolia
```

## Kwala Workflows

The following workflows are configured to interact with these contracts:

1. **player-victory-reward.yaml** - Automated reward distribution on player victory
2. **quest-completion.yaml** - Quest completion tracking and bonus rewards
3. **leaderboard-system.yaml** - Real-time leaderboard updates
4. **achievement-system.yaml** - Progressive achievement tracking

## Next Steps

1. Contracts deployed to Sepolia
2. Landing page updated with contract addresses
3. README updated with deployment info

## Resources

- **Landing Page:** `index.html` (ready to deploy)
- **Documentation:** See `README.md` and `DEPLOYMENT.md`
- **Workflows:** See `workflows/` directory
- **Tests:** Run `npm test` for full test suite (114 tests)

