const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🔍 Starting contract verification...\n");

  // Get network name
  const network = hre.network.name;
  console.log("🌐 Network:", network);

  // Find latest deployment file
  const deploymentsDir = path.join(__dirname, "../../4_delivery/deployments");
  
  if (!fs.existsSync(deploymentsDir)) {
    console.error("❌ No deployments directory found!");
    console.log("💡 Please deploy contracts first using: npm run deploy:sepolia");
    process.exit(1);
  }

  const files = fs.readdirSync(deploymentsDir)
    .filter(f => f.startsWith(network) && f.endsWith('.json'))
    .sort()
    .reverse();

  if (files.length === 0) {
    console.error(`❌ No deployment found for network: ${network}`);
    console.log("💡 Please deploy contracts first using: npm run deploy:sepolia");
    process.exit(1);
  }

  const latestFile = files[0];
  console.log("📄 Using deployment file:", latestFile);

  const deploymentInfo = JSON.parse(
    fs.readFileSync(path.join(deploymentsDir, latestFile), "utf8")
  );

  console.log("\n📋 Contract Addresses:");
  console.log("   GameContract:        ", deploymentInfo.contracts.GameContract);
  console.log("   LeaderboardContract: ", deploymentInfo.contracts.LeaderboardContract);
  console.log("   RewardContract:      ", deploymentInfo.contracts.RewardContract);
  console.log();

  // Verify GameContract
  console.log("🔍 Verifying GameContract...");
  try {
    await hre.run("verify:verify", {
      address: deploymentInfo.contracts.GameContract,
      constructorArguments: [],
    });
    console.log("✅ GameContract verified!");
  } catch (error) {
    if (error.message.includes("Already Verified")) {
      console.log("✅ GameContract already verified!");
    } else {
      console.error("❌ GameContract verification failed:", error.message);
    }
  }

  console.log();

  // Verify LeaderboardContract
  console.log("🔍 Verifying LeaderboardContract...");
  try {
    await hre.run("verify:verify", {
      address: deploymentInfo.contracts.LeaderboardContract,
      constructorArguments: [],
    });
    console.log("✅ LeaderboardContract verified!");
  } catch (error) {
    if (error.message.includes("Already Verified")) {
      console.log("✅ LeaderboardContract already verified!");
    } else {
      console.error("❌ LeaderboardContract verification failed:", error.message);
    }
  }

  console.log();

  // Verify RewardContract
  console.log("🔍 Verifying RewardContract...");
  try {
    await hre.run("verify:verify", {
      address: deploymentInfo.contracts.RewardContract,
      constructorArguments: [],
    });
    console.log("✅ RewardContract verified!");
  } catch (error) {
    if (error.message.includes("Already Verified")) {
      console.log("✅ RewardContract already verified!");
    } else {
      console.error("❌ RewardContract verification failed:", error.message);
    }
  }

  console.log("\n" + "=".repeat(60));
  console.log("🎉 Verification Complete!");
  console.log("=".repeat(60));
  console.log("\n🔗 View on Block Explorer:");
  
  const explorerUrl = getExplorerUrl(network);
  console.log(`   GameContract:        ${explorerUrl}/address/${deploymentInfo.contracts.GameContract}#code`);
  console.log(`   LeaderboardContract: ${explorerUrl}/address/${deploymentInfo.contracts.LeaderboardContract}#code`);
  console.log(`   RewardContract:      ${explorerUrl}/address/${deploymentInfo.contracts.RewardContract}#code`);
  console.log();
}

function getExplorerUrl(network) {
  const explorers = {
    sepolia: "https://sepolia.etherscan.io",
    mumbai: "https://mumbai.polygonscan.com",
    arbitrumSepolia: "https://sepolia.arbiscan.io",
  };
  return explorers[network] || "https://etherscan.io";
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Verification failed:", error);
    process.exit(1);
  });

