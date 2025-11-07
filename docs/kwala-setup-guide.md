# Kwala Platform Setup Guide

**Project:** Automated Gaming Mechanics Engine  
**Platform:** Kwala Serverless Workflows  
**Audience:** First-time Kwala users

---

## 🎯 What You'll Learn

This guide walks you through:
1. Creating a Kwala account
2. Setting up your first workspace
3. Understanding the dashboard
4. Configuring wallet connections
5. Setting up notifications
6. Best practices for workflow management

**Time Required:** 15-20 minutes

---

## 📋 Prerequisites

Before starting, ensure you have:
- [ ] Email address for account creation
- [ ] MetaMask or similar Web3 wallet
- [ ] Testnet ETH in wallet (for gas fees)
- [ ] Basic understanding of smart contracts
- [ ] Contract addresses from deployment

---

## 🚀 Step 1: Create Kwala Account

### Sign Up Process

1. **Visit Kwala Platform**
   ```
   URL: https://kwala.com/
   or: https://app.kwala.com/
   ```

2. **Choose Sign-Up Method**
   
   **Option A: Email + Password**
   - Click "Sign Up"
   - Enter email address
   - Create strong password
   - Verify email (check inbox)
   
   **Option B: Social OAuth**
   - Click "Sign in with Google"
   - Or "Sign in with GitHub"
   - Authorize Kwala access
   
   **Option C: Wallet Connect**
   - Click "Connect Wallet"
   - Choose MetaMask/WalletConnect
   - Sign message to verify ownership

3. **Complete Profile**
   - Username: `your_username`
   - Display Name: `Your Name`
   - Organization: `Solo Developer` or team name
   - Use Case: `Gaming DApp Automation`

4. **Verify Email** (if required)
   - Check inbox for verification email
   - Click verification link
   - Return to Kwala dashboard

---

## 🏢 Step 2: Create Workspace

### What is a Workspace?

A workspace is a container for:
- Workflows (automation scripts)
- Triggers (event listeners)
- Executions (run history)
- Settings (configuration)
- Team members (collaboration)

### Create Your First Workspace

1. **Navigate to Workspaces**
   - After login, click "Workspaces" in sidebar
   - Or click "Create Workspace" button

2. **Enter Workspace Details**
   ```
   Name: Gaming DApp Automation
   Description: Automated gaming mechanics for Kwala Hacker House
   Type: Gaming / DeFi
   Region: Auto (or closest to you)
   ```

3. **Configure Workspace Settings**
   - **Visibility:** Private (recommended for hackathon)
   - **Collaboration:** Solo or invite team
   - **Billing:** Free tier (sufficient for hackathon)

4. **Save Workspace ID**
   ```bash
   # Add to your .env file
   KWALA_WORKSPACE_ID=ws_abc123xyz789
   ```

---

## 🎛️ Step 3: Dashboard Overview

### Main Dashboard Sections

#### 1. Workflows Tab
- **Purpose:** Manage automation workflows
- **Features:**
  - Create new workflows
  - Upload YAML files
  - Edit existing workflows
  - Enable/disable workflows
  - View workflow status

#### 2. Executions Tab
- **Purpose:** Monitor workflow runs
- **Features:**
  - Real-time execution list
  - Filter by status/date/workflow
  - View execution details
  - Check logs and errors
  - Retry failed executions

#### 3. Triggers Tab
- **Purpose:** Manage event listeners
- **Features:**
  - View active triggers
  - Configure trigger settings
  - Test trigger detection
  - Monitor trigger health

#### 4. Analytics Tab
- **Purpose:** View performance metrics
- **Features:**
  - Execution success rate
  - Average execution time
  - Gas costs analysis
  - Event detection latency
  - Usage statistics

#### 5. Settings Tab
- **Purpose:** Configure workspace
- **Features:**
  - Wallet connections
  - API keys
  - Notifications
  - Team management
  - Billing

---

## 🔗 Step 4: Connect Wallets

### Why Connect Wallets?

Kwala needs wallet access to:
- Execute transactions on your behalf
- Pay gas fees for automated actions
- Sign messages for authentication
- Interact with smart contracts

### Connect Ethereum Wallet (Sepolia)

1. **Navigate to Settings → Wallets**
2. **Click "Add Wallet"**
3. **Select Network:** Ethereum Sepolia
4. **Choose Connection Method:**
   
   **Option A: Import Private Key** (Recommended for automation)
   ```
   - Click "Import Private Key"
   - Paste testnet wallet private key
   - Name: "Sepolia Automation Wallet"
   - Save
   ```
   
   **Option B: Connect MetaMask** (For manual testing)
   ```
   - Click "Connect MetaMask"
   - Approve connection
   - Select Sepolia network
   - Confirm
   ```

5. **Fund Wallet**
   ```
   - Ensure wallet has 0.1+ ETH
   - Check balance in dashboard
   - Get more from faucets if needed
   ```

### Connect Polygon Wallet (Mumbai)

1. **Click "Add Wallet" again**
2. **Select Network:** Polygon Mumbai
3. **Import same private key** (or different)
4. **Fund with Mumbai MATIC**
   - Visit: https://faucet.polygon.technology/
   - Get testnet MATIC
   - Verify balance

### Security Best Practices

⚠️ **IMPORTANT:**
- Use dedicated testnet wallets only
- Never use mainnet private keys
- Keep private keys secure
- Rotate keys regularly
- Monitor wallet activity

---

## 🔔 Step 5: Configure Notifications

### Email Notifications

1. **Go to Settings → Notifications**
2. **Enable Email Notifications**
3. **Configure Alerts:**
   ```
   Workflow execution failed
   Workflow execution succeeded (optional)
   Trigger detection issues
   Low wallet balance warning
   Daily summary report
   ```

### Webhook Notifications (Optional)

1. **Click "Add Webhook"**
2. **Enter Webhook URL:**
   ```
   https://your-server.com/kwala-webhook
   ```
3. **Select Events:**
   - Execution completed
   - Execution failed
   - Trigger activated
4. **Test Webhook**

### Slack Integration (Optional)

1. **Click "Connect Slack"**
2. **Authorize Kwala app**
3. **Select Channel:** `#kwala-alerts`
4. **Configure Notifications:**
   - Failed executions → Slack
   - Success summary → Email

---

## 📊 Step 6: Understand Workflow Lifecycle

### Workflow States

```
Created → Uploaded → Configured → Enabled → Listening
                                              ↓
                                         Event Detected
                                              ↓
                                         Executing Actions
                                              ↓
                                    Success / Failed / Retry
```

### Execution Flow

1. **Event Detection**
   - Kwala monitors blockchain
   - Detects matching event
   - Validates event data

2. **Workflow Trigger**
   - Loads workflow configuration
   - Prepares execution context
   - Checks conditions

3. **Action Execution**
   - Executes actions sequentially
   - Handles dependencies
   - Manages gas fees

4. **Result Logging**
   - Records execution result
   - Logs all actions
   - Sends notifications

---

## 🎯 Step 7: Best Practices

### Workflow Management

1. **Naming Convention**
   ```
   Good: player-victory-reward-v1
   Good: quest-completion-sepolia
   ❌ Bad: workflow1
   ❌ Bad: test
   ```

2. **Version Control**
   - Keep YAML files in git
   - Tag versions: v1.0, v1.1, etc.
   - Document changes
   - Test before deploying

3. **Testing Strategy**
   - Test on testnet first
   - Use small amounts
   - Monitor closely
   - Verify all actions

### Gas Management

1. **Set Appropriate Limits**
   ```yaml
   gas_limit: 200000  # Not too high, not too low
   ```

2. **Monitor Gas Costs**
   - Check execution history
   - Optimize if needed
   - Set budget alerts

3. **Handle Gas Failures**
   ```yaml
   error_handling:
     on_failure: retry
     max_retries: 3
   ```

### Security

1. **Access Control**
   - Use role-based permissions
   - Limit team access
   - Audit regularly

2. **Wallet Security**
   - Dedicated automation wallets
   - Minimum required balance
   - Monitor transactions

3. **Code Review**
   - Review workflows before deploy
   - Test thoroughly
   - Document assumptions

---

## Setup Checklist

### Account Setup
- [ ] Kwala account created
- [ ] Email verified
- [ ] Profile completed
- [ ] 2FA enabled (if available)

### Workspace Setup
- [ ] Workspace created
- [ ] Workspace ID saved
- [ ] Settings configured
- [ ] Team invited (if applicable)

### Wallet Configuration
- [ ] Sepolia wallet connected
- [ ] Mumbai wallet connected
- [ ] Wallets funded with testnet tokens
- [ ] Balance monitoring enabled

### Notifications
- [ ] Email notifications enabled
- [ ] Webhook configured (optional)
- [ ] Slack connected (optional)
- [ ] Alert preferences set

### Ready for Workflows
- [ ] Dashboard familiarized
- [ ] Workflow lifecycle understood
- [ ] Best practices reviewed
- [ ] Ready to upload workflows

---

## 🚨 Troubleshooting

### Issue: Can't Create Account
**Solutions:**
- Try different email provider
- Use social OAuth instead
- Clear browser cache
- Try different browser

### Issue: Wallet Connection Failed
**Solutions:**
- Check network selection
- Verify MetaMask is unlocked
- Try importing private key instead
- Check wallet has testnet tokens

### Issue: Notifications Not Working
**Solutions:**
- Check email spam folder
- Verify email address
- Re-enable notifications
- Test with manual trigger

---

## 📚 Next Steps

After completing setup:

1. **Upload Workflows**
   - Follow [Kwala Integration Guide](./kwala-integration-guide.md)
   - Update contract addresses
   - Deploy workflows

2. **Test Workflows**
   - Trigger test events
   - Monitor executions
   - Verify results

3. **Monitor & Optimize**
   - Check execution logs
   - Optimize gas usage
   - Refine workflows

---

## 📖 Resources

### Kwala Documentation
- Getting Started: https://docs.kwala.com/getting-started
- Workflows: https://docs.kwala.com/workflows
- Triggers: https://docs.kwala.com/triggers
- Actions: https://docs.kwala.com/actions

### Our Documentation
- [Kwala Integration Guide](./kwala-integration-guide.md)
- [Deployment Guide](./deployment-guide.md)
- [Workflow Files](../3_dev/workflows/)

### Support
- Kwala Discord: (link)
- Kwala Support: support@kwala.com
- Documentation: https://docs.kwala.com/

---

**Estimated Time:** 15-20 minutes  
**Difficulty:** Easy  
**Prerequisites:** Web3 wallet, testnet tokens

---

*Project: Automated Gaming Mechanics Engine*  
*Hackathon: Kwala Hacker House (DoraHacks)*

