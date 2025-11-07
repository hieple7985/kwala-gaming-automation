const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

/**
 * Pre-Deployment Checklist Script
 * 
 * Verifies all requirements before deploying to testnet
 */

async function main() {
  console.log("\n" + "=".repeat(70));
  console.log("🔍 PRE-DEPLOYMENT CHECKLIST");
  console.log("=".repeat(70) + "\n");

  let allChecksPassed = true;
  const issues = [];

  // Check 1: .env file exists
  console.log("📋 Check 1: Environment Configuration");
  const envPath = path.join(__dirname, "../../.env");
  if (fs.existsSync(envPath)) {
    console.log("   ✅ .env file exists");
    
    // Check if .env has required keys
    const envContent = fs.readFileSync(envPath, "utf8");
    const requiredKeys = [
      "PRIVATE_KEY",
      "SEPOLIA_RPC_URL",
      "ETHERSCAN_API_KEY"
    ];
    
    const missingKeys = [];
    for (const key of requiredKeys) {
      if (!envContent.includes(key) || envContent.includes(`${key}=your_`)) {
        missingKeys.push(key);
      }
    }
    
    if (missingKeys.length > 0) {
      console.log("   ⚠️  Missing or placeholder values for:", missingKeys.join(", "));
      issues.push(`Configure these keys in .env: ${missingKeys.join(", ")}`);
      allChecksPassed = false;
    } else {
      console.log("   ✅ All required environment variables configured");
    }
  } else {
    console.log("   ❌ .env file not found");
    console.log("   💡 Run: cp .env.example .env");
    issues.push("Create .env file from .env.example");
    allChecksPassed = false;
  }

  // Check 2: Contracts compile
  console.log("\n📋 Check 2: Smart Contracts Compilation");
  try {
    await hre.run("compile");
    console.log("   ✅ All contracts compiled successfully");
  } catch (error) {
    console.log("   ❌ Compilation failed:", error.message);
    issues.push("Fix compilation errors");
    allChecksPassed = false;
  }

  // Check 3: Tests pass
  console.log("\n📋 Check 3: Test Suite");
  try {
    const testResult = require("child_process").execSync("npm test", {
      cwd: path.join(__dirname, "../.."),
      encoding: "utf8",
      stdio: "pipe"
    });
    
    if (testResult.includes("passing")) {
      const matches = testResult.match(/(\d+) passing/);
      if (matches) {
        console.log(`   ✅ All ${matches[1]} tests passing`);
      } else {
        console.log("   ✅ Tests passing");
      }
    }
  } catch (error) {
    console.log("   ❌ Some tests failed");
    issues.push("Fix failing tests before deployment");
    allChecksPassed = false;
  }

  // Check 4: Deployment artifacts folder
  console.log("\n📋 Check 4: Deployment Infrastructure");
  const deploymentsDir = path.join(__dirname, "../../4_delivery/deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
    console.log("   ✅ Created deployments folder");
  } else {
    console.log("   ✅ Deployments folder exists");
  }

  // Check 5: Workflows exist
  console.log("\n📋 Check 5: Kwala Workflows");
  const workflowsDir = path.join(__dirname, "../workflows");
  if (fs.existsSync(workflowsDir)) {
    const workflows = fs.readdirSync(workflowsDir).filter(f => f.endsWith(".yaml"));
    console.log(`   ✅ Found ${workflows.length} workflow files:`);
    workflows.forEach(w => console.log(`      - ${w}`));
  } else {
    console.log("   ⚠️  Workflows folder not found");
    issues.push("Create Kwala workflow files");
    allChecksPassed = false;
  }

  // Check 6: Documentation
  console.log("\n📋 Check 6: Documentation");
  const docsDir = path.join(__dirname, "../../4_delivery/docs");
  if (fs.existsSync(docsDir)) {
    const docs = fs.readdirSync(docsDir).filter(f => f.endsWith(".md"));
    console.log(`   ✅ Found ${docs.length} documentation files`);
  } else {
    console.log("   ⚠️  Documentation folder not found");
  }

  // Check 7: Network connectivity
  console.log("\n📋 Check 7: Network Connectivity");
  try {
    const [deployer] = await hre.ethers.getSigners();
    console.log("   ✅ Can connect to network:", hre.network.name);
    console.log("   📝 Deployer address:", deployer.address);
    
    if (hre.network.name !== "hardhat") {
      const balance = await deployer.getBalance();
      const balanceInEth = hre.ethers.utils.formatEther(balance);
      console.log("   💰 Balance:", balanceInEth, "ETH");
      
      if (balance.isZero()) {
        console.log("   ⚠️  Account has no balance!");
        issues.push("Fund deployer account with testnet ETH");
        allChecksPassed = false;
      }
    }
  } catch (error) {
    console.log("   ❌ Network connection failed:", error.message);
    issues.push("Check network configuration and RPC URL");
    allChecksPassed = false;
  }

  // Check 8: Gas estimation
  console.log("\n📋 Check 8: Gas Estimation");
  try {
    const GameContract = await hre.ethers.getContractFactory("GameContract");
    const deployTx = GameContract.getDeployTransaction();
    const gasEstimate = await hre.ethers.provider.estimateGas(deployTx);
    const gasPrice = await hre.ethers.provider.getGasPrice();
    const estimatedCost = gasEstimate.mul(gasPrice);
    const costInEth = hre.ethers.utils.formatEther(estimatedCost);
    
    console.log("   ✅ Estimated deployment cost:");
    console.log(`      Gas: ${gasEstimate.toString()}`);
    console.log(`      Cost: ~${costInEth} ETH (for GameContract)`);
    console.log(`      Total for 3 contracts: ~${(parseFloat(costInEth) * 3).toFixed(6)} ETH`);
  } catch (error) {
    console.log("   ⚠️  Could not estimate gas:", error.message);
  }

  // Summary
  console.log("\n" + "=".repeat(70));
  if (allChecksPassed) {
    console.log("✅ ALL CHECKS PASSED - READY FOR DEPLOYMENT!");
  } else {
    console.log("❌ SOME CHECKS FAILED - PLEASE FIX ISSUES BEFORE DEPLOYMENT");
    console.log("\n🔧 Issues to fix:");
    issues.forEach((issue, i) => {
      console.log(`   ${i + 1}. ${issue}`);
    });
  }
  console.log("=".repeat(70) + "\n");

  // Deployment instructions
  if (allChecksPassed) {
    console.log("📝 Ready to deploy! Run:");
    console.log("   npm run deploy:sepolia     # Deploy to Ethereum Sepolia");
    console.log("   npm run deploy:mumbai      # Deploy to Polygon Mumbai");
    console.log("\n📝 After deployment:");
    console.log("   1. Verify contracts: npm run verify:sepolia");
    console.log("   2. Test deployment: npm run test:deployed:sepolia");
    console.log("   3. Update Kwala workflows with contract addresses");
    console.log("   4. Deploy workflows to Kwala platform\n");
  }

  process.exit(allChecksPassed ? 0 : 1);
}

main()
  .then(() => {})
  .catch((error) => {
    console.error("❌ Pre-deployment check failed:", error);
    process.exit(1);
  });

