# Kwala Integration Guide

**Project:** Automated Gaming Mechanics Engine  
**Platform:** Kwala Serverless Workflows  

---

## 📋 Overview

This guide explains how to integrate your deployed smart contracts with Kwala's serverless workflow platform for automated gaming mechanics.

### What is Kwala?

Kwala is a serverless workflow automation platform for Web3 that allows you to:
- Listen to blockchain events in real-time
- Execute automated actions across multiple chains
- Build complex workflows without managing infrastructure
- Monitor and debug workflow executions

---

## 🎯 Our Workflows

We have 4 production-ready workflows:

1. **Player Victory Reward** - Distributes rewards when players win
2. **Quest Completion** - Rewards quest completion with bonuses
3. **Leaderboard System** - Updates rankings and rewards top players
4. **Achievement System** - Progressive achievement rewards

---

## 🚀 Quick Start

### Prerequisites

- [ ] Smart contracts deployed to testnet (Sepolia/Mumbai)
- [ ] Contract addresses recorded
- [ ] Contracts verified on block explorers
- [ ] Kwala account created
- [ ] Workspace created on Kwala platform

### 5-Step Integration

```
1. Create Kwala Account → 2 minutes
2. Update Workflow Files → 5 minutes
3. Upload Workflows → 10 minutes
4. Configure Triggers → 5 minutes
5. Test Workflows → 10 minutes
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Total Time: ~30 minutes
```

---

## 📝 Step 1: Create Kwala Account

### Sign Up

1. Visit: https://kwala.com/ (or platform URL)
2. Click "Sign Up" or "Get Started"
3. Choose authentication method:
   - Email + Password
   - Google OAuth
   - GitHub OAuth
   - Wallet Connect

4. Verify your email (if required)
5. Complete profile setup

### Create Workspace

1. After login, click "Create Workspace"
2. Enter workspace details:
   - **Name:** "Gaming DApp Automation"
   - **Description:** "Automated gaming mechanics for hackathon"
   - **Type:** "Gaming" or "DeFi"

3. Save workspace ID for later:
   ```
   KWALA_WORKSPACE_ID=your_workspace_id_here
   ```

---

## 📝 Step 2: Update Workflow Files

### Get Your Contract Addresses

From your deployment (Day 10):
```bash
# View latest deployment
cat 4_delivery/deployments/sepolia-*.json
```

Record these addresses:
```
GameContract:        0x_______________________
LeaderboardContract: 0x_______________________
RewardContract:      0x_______________________
```

### Update Each Workflow File

#### 1. player-victory-reward.yaml

Replace these placeholders:
```yaml
Line 13: contract: "0x_GAME_CONTRACT_ADDRESS_HERE"
         → contract: "0xYourGameContractAddress"

Line 28: contract: "0x_REWARD_CONTRACT_ADDRESS_HERE"
         → contract: "0xYourRewardContractAddress"

Line 41: contract: "0x_LEADERBOARD_CONTRACT_ADDRESS_HERE"
         → contract: "0xYourLeaderboardContractAddress"
```

#### 2. quest-completion.yaml

Replace these placeholders:
```yaml
Line 13: contract: "0x_GAME_CONTRACT_ADDRESS_HERE"
Line 30: contract: "0x_REWARD_CONTRACT_ADDRESS_HERE"
Line 43: contract: "0x_LEADERBOARD_CONTRACT_ADDRESS_HERE"
Line 56: contract: "0x_GAME_CONTRACT_ADDRESS_HERE"
Line 69: contract: "0x_REWARD_CONTRACT_ADDRESS_HERE"
Line 84: contract: "0x_REWARD_CONTRACT_ADDRESS_HERE"
```

#### 3. leaderboard-system.yaml

Replace these placeholders:
```yaml
Line 13: contract: "0x_GAME_CONTRACT_ADDRESS_HERE"
Line 28: contract: "0x_LEADERBOARD_CONTRACT_ADDRESS_HERE"
Line 40: contract: "0x_LEADERBOARD_CONTRACT_ADDRESS_HERE"
Line 53: contract: "0x_REWARD_CONTRACT_ADDRESS_HERE"
Line 68: contract: "0x_REWARD_CONTRACT_ADDRESS_HERE"
Line 82: contract: "0x_REWARD_CONTRACT_ADDRESS_HERE"
```

#### 4. achievement-system.yaml

Replace these placeholders:
```yaml
Line 13: contract: "0x_GAME_CONTRACT_ADDRESS_HERE"
Line 28: contract: "0x_GAME_CONTRACT_ADDRESS_HERE"
Line 40: contract: "0x_REWARD_CONTRACT_ADDRESS_HERE"
Line 55: contract: "0x_REWARD_CONTRACT_ADDRESS_HERE"
Line 69: contract: "0x_REWARD_CONTRACT_ADDRESS_HERE"
Line 83: contract: "0x_REWARD_CONTRACT_ADDRESS_HERE"
Line 97: contract: "0x_REWARD_CONTRACT_ADDRESS_HERE"
Line 111: contract: "0x_REWARD_CONTRACT_ADDRESS_HERE"
Line 125: contract: "0x_REWARD_CONTRACT_ADDRESS_HERE"
```

### Quick Update Script

```bash
# Set your contract addresses
GAME_CONTRACT="0xYourGameContractAddress"
LEADERBOARD_CONTRACT="0xYourLeaderboardContractAddress"
REWARD_CONTRACT="0xYourRewardContractAddress"

# Update all workflow files (macOS/Linux)
cd /workflows/

# Backup originals
cp player-victory-reward.yaml player-victory-reward.yaml.bak
cp quest-completion.yaml quest-completion.yaml.bak
cp leaderboard-system.yaml leaderboard-system.yaml.bak
cp achievement-system.yaml achievement-system.yaml.bak

# Replace placeholders
sed -i '' "s/0x_GAME_CONTRACT_ADDRESS_HERE/$GAME_CONTRACT/g" *.yaml
sed -i '' "s/0x_LEADERBOARD_CONTRACT_ADDRESS_HERE/$LEADERBOARD_CONTRACT/g" *.yaml
sed -i '' "s/0x_REWARD_CONTRACT_ADDRESS_HERE/$REWARD_CONTRACT/g" *.yaml

echo "All workflow files updated!"
```

---

## 📝 Step 3: Upload Workflows to Kwala

### Via Kwala Dashboard

1. **Navigate to Workflows**
   - Log in to Kwala dashboard
   - Go to your workspace
   - Click "Workflows" in sidebar

2. **Upload First Workflow**
   - Click "Create Workflow" or "Upload"
   - Choose "Upload YAML" option
   - Select `player-victory-reward.yaml`
   - Review workflow configuration
   - Click "Save" or "Deploy"

3. **Repeat for Other Workflows**
   - Upload `quest-completion.yaml`
   - Upload `leaderboard-system.yaml`
   - Upload `achievement-system.yaml`

### Via Kwala CLI (if available)

```bash
# Install Kwala CLI
npm install -g @kwala/cli

# Login
kwala login

# Set workspace
kwala workspace use your_workspace_id

# Upload workflows
kwala workflow deploy /workflows/player-victory-reward.yaml
kwala workflow deploy /workflows/quest-completion.yaml
kwala workflow deploy /workflows/leaderboard-system.yaml
kwala workflow deploy /workflows/achievement-system.yaml

# List workflows
kwala workflow list
```

---

## 📝 Step 4: Configure Workflow Triggers

### Enable Event Listeners

For each workflow:

1. **Go to Workflow Settings**
   - Select workflow from list
   - Click "Settings" or "Configure"

2. **Configure Trigger**
   - Verify chain: `ethereum`
   - Verify network: `sepolia`
   - Verify contract address
   - Verify event name
   - Enable trigger

3. **Set Gas Configuration**
   - Gas limit: Use defaults from YAML
   - Gas price: `auto` or set max
   - Priority: `medium`

4. **Configure Notifications**
   - Email notifications: Enable
   - Webhook URL: (optional)
   - Slack integration: (optional)

### Configure Kwala Bot Address

The RewardContract needs to know the Kwala bot address:

```bash
# Using Hardhat console
npx hardhat console --network sepolia

# Get Kwala bot address from dashboard
const KWALA_BOT_ADDRESS = "0xKwalaBotAddress";

# Set in RewardContract
const rewardContract = await ethers.getContractAt(
  "RewardContract",
  "0xYourRewardContractAddress"
);

const tx = await rewardContract.setKwalaBotAddress(KWALA_BOT_ADDRESS);
await tx.wait();

console.log("Kwala bot configured!");
```

---

## 📝 Step 5: Test Workflows

### Test Strategy

1. **Manual Event Trigger**
2. **Monitor Workflow Execution**
3. **Verify Actions Completed**
4. **Check Logs and Errors**

### Test Workflow 1: Player Victory Reward

```bash
# Trigger PlayerWonGame event
npx hardhat console --network sepolia

const gameContract = await ethers.getContractAt(
  "GameContract",
  "0xYourGameContractAddress"
);

// Record a test win
const tx = await gameContract.playerWon(
  "0xTestPlayerAddress",
  100  // points
);
await tx.wait();

console.log("Event emitted! Check Kwala dashboard...");
```

**Expected Results:**
- Kwala detects PlayerWonGame event
- Distributes 10,000 tokens (100 points × 100)
- Updates leaderboard with 100 points
- Logs success message

### Test Workflow 2: Quest Completion

```bash
const tx = await gameContract.questCompleted(
  "0xTestPlayerAddress",
  1,     // questId
  500    // reward
);
await tx.wait();
```

**Expected Results:**
- Distributes 500 tokens
- Updates leaderboard
- Checks for all quests complete
- Bonus if all quests done

### Monitor in Kwala Dashboard

1. **Go to Workflow Executions**
   - View recent executions
   - Check status (Success/Failed/Pending)
   - View execution timeline

2. **Check Logs**
   - Click on execution
   - View detailed logs
   - Check each action status
   - Review gas costs

3. **Debug Failures**
   - View error messages
   - Check transaction hashes
   - Verify contract addresses
   - Check gas limits

---

## 🔍 Monitoring & Debugging

### Kwala Dashboard Features

#### Execution History
- View all workflow executions
- Filter by status, date, workflow
- Export execution data

#### Real-time Logs
- Live log streaming
- Log levels: info, warn, error
- Search and filter logs

#### Analytics
- Execution success rate
- Average execution time
- Gas costs per workflow
- Event detection latency

### Common Issues

#### Issue 1: Event Not Detected
**Symptoms:** Workflow doesn't trigger  
**Solutions:**
- Verify contract address is correct
- Check event name matches exactly
- Ensure contract is on correct network
- Verify event was actually emitted

#### Issue 2: Action Failed
**Symptoms:** Workflow triggers but action fails  
**Solutions:**
- Check gas limit is sufficient
- Verify function name is correct
- Check parameter types match
- Ensure Kwala bot has permissions

#### Issue 3: Cross-Chain Delay
**Symptoms:** Actions on different chains are slow  
**Solutions:**
- This is normal for cross-chain
- Increase retry delay if needed
- Monitor bridge/relay status
- Check network congestion

---

## 📊 Workflow Summary

### Workflow 1: Player Victory Reward
- **Trigger:** PlayerWonGame event
- **Actions:** 2 contract calls + 1 log
- **Chains:** Ethereum (Sepolia) + Polygon (Mumbai)
- **Gas:** ~350k total

### Workflow 2: Quest Completion
- **Trigger:** QuestCompleted event
- **Actions:** Up to 5 contract calls + 1 log
- **Chains:** Ethereum (Sepolia) + Polygon (Mumbai)
- **Gas:** ~900k total (with bonuses)

### Workflow 3: Leaderboard System
- **Trigger:** PlayerWonGame event
- **Actions:** Up to 5 contract calls + 1 log
- **Chains:** Ethereum (Sepolia) + Polygon (Mumbai)
- **Gas:** ~900k total (with champion rewards)

### Workflow 4: Achievement System
- **Trigger:** PlayerWonGame event
- **Actions:** Up to 9 contract calls + 1 log
- **Chains:** Ethereum (Sepolia) + Polygon (Mumbai)
- **Gas:** ~1.8M total (all achievements)

---

## Integration Checklist

### Pre-Integration
- [ ] Contracts deployed to Sepolia
- [ ] Contracts deployed to Mumbai (if needed)
- [ ] All contracts verified
- [ ] Contract addresses recorded
- [ ] Kwala account created
- [ ] Workspace created

### Workflow Configuration
- [ ] All 4 YAML files updated with addresses
- [ ] Workflows uploaded to Kwala
- [ ] Triggers enabled
- [ ] Gas limits configured
- [ ] Notifications configured

### Testing
- [ ] Test PlayerWonGame event
- [ ] Test QuestCompleted event
- [ ] Verify token distribution
- [ ] Verify leaderboard updates
- [ ] Check achievement unlocks
- [ ] Monitor execution logs

### Production Ready
- [ ] All workflows tested successfully
- [ ] Error handling verified
- [ ] Monitoring configured
- [ ] Documentation complete
- [ ] Team trained on dashboard

---

## 🎯 Success Criteria

- All 4 workflows deployed
- All triggers active and listening
- Test events processed successfully
- Actions executed correctly
- Logs show expected behavior
- No errors in execution history

---

## 📚 Resources

### Kwala Documentation
- Platform Docs: https://docs.kwala.com/
- Workflow Syntax: https://docs.kwala.com/workflows
- Event Triggers: https://docs.kwala.com/triggers
- Actions: https://docs.kwala.com/actions

### Our Documentation
- [Deployment Guide](./DEPLOYMENT.md)
- [Smart Contracts](..//contracts/)
- [Workflow Files](..//workflows/)

### Support
- Kwala Discord: (link if available)
- Kwala Support: support@kwala.com
- Documentation: https://docs.kwala.com/

---

**Status:** Ready for Integration  
**Workflows:** 4 production-ready  
**Estimated Time:** 30-60 minutes  
**Difficulty:** Medium

---

*Project: Automated Gaming Mechanics Engine*  
*Hackathon: Kwala Hacker House (DoraHacks)*

