# 🚀 Quick Deployment Guide

**Project:** Automated Gaming Mechanics Engine  
**Network:** Sepolia Testnet

---

## ⚡ Quick Start (5 Steps)

### 1️⃣ Setup Environment
```bash
# Copy environment template
cp .env.example .env

# Edit .env and add:
# - PRIVATE_KEY (your testnet wallet)
# - SEPOLIA_RPC_URL (or use default)
# - ETHERSCAN_API_KEY (from etherscan.io)
```

### 2️⃣ Get Testnet ETH
Visit any faucet and get 0.1+ ETH:
- https://sepoliafaucet.com/ (Alchemy)
- https://faucets.chain.link/sepolia (Chainlink)
- https://faucet.quicknode.com/ethereum/sepolia (QuickNode)

### 3️⃣ Deploy Contracts
```bash
npm run deploy:sepolia
```

### 4️⃣ Verify Contracts
```bash
npm run verify:sepolia
```

### 5️⃣ Test Deployment
```bash
npm run test:deployed:sepolia
```

---

## 📋 Available Commands

### Deployment
```bash
npm run deploy:sepolia          # Deploy to Sepolia testnet
npm run deploy:mumbai           # Deploy to Mumbai testnet
```

### Verification
```bash
npm run verify:sepolia          # Verify on Sepolia Etherscan
npm run verify:mumbai           # Verify on Mumbai Polygonscan
```

### Testing
```bash
npm test                        # Run local tests (109 tests)
npm run test:coverage           # Run with coverage
npm run test:deployed:sepolia   # Test deployed contracts
npm run test:deployed:mumbai    # Test deployed contracts
```

### Development
```bash
npm run compile                 # Compile contracts
npm run clean                   # Clean artifacts
npm run node                    # Start local node
```

---

## 📁 Deployment Artifacts

After deployment, check:
```
/deployments/
├── sepolia-{timestamp}.json       # Deployment info
└── test-results-sepolia-{timestamp}.json  # Test results
```

---

## 🔗 Contract Addresses

After deployment, find addresses in:
- Console output
- `/deployments/sepolia-*.json`
- Etherscan (after verification)

---

## 📚 Full Documentation

For detailed instructions, see:
- [Deployment Guide](docs/deployment-guide.md) - Complete guide
- [Deployment Checklist](docs/deployment-checklist.md) - Step-by-step checklist

---

## 🆘 Need Help?

### Common Issues

**Insufficient funds?**
```bash
# Check balance
npx hardhat console --network sepolia
const [deployer] = await ethers.getSigners();
console.log(ethers.utils.formatEther(await deployer.getBalance()));
```

**Verification failed?**
- Wait 1-2 minutes after deployment
- Check ETHERSCAN_API_KEY in .env
- Ensure contract compiled with same settings

**RPC error?**
- Check SEPOLIA_RPC_URL in .env
- Try: `https://rpc.sepolia.org`
- Or: `https://eth-sepolia.g.alchemy.com/v2/demo`

---

## ✅ Success Criteria

- [ ] All 3 contracts deployed
- [ ] All contracts verified on Etherscan
- [ ] All tests passing
- [ ] Gas costs < 0.01 ETH
- [ ] Ready for Kwala integration

---

**Quick Links:**
- [Sepolia Etherscan](https://sepolia.etherscan.io/)
- [Sepolia Faucet](https://sepoliafaucet.com/)
- [Hardhat Docs](https://hardhat.org/docs)

---

*For hackathon: Kwala Hacker House (DoraHacks)*

