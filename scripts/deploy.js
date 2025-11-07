const hre = require("hardhat");

async function main() {
  console.log("Starting deployment...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  console.log("Balance:", (await deployer.getBalance()).toString(), "\n");

  console.log("Deploying GameContract...");
  const GameContract = await hre.ethers.getContractFactory("GameContract");
  const gameContract = await GameContract.deploy();
  await gameContract.deployed();
  console.log("GameContract:", gameContract.address);

  console.log("\nDeploying LeaderboardContract...");
  const LeaderboardContract = await hre.ethers.getContractFactory("LeaderboardContract");
  const leaderboardContract = await LeaderboardContract.deploy();
  await leaderboardContract.deployed();
  console.log("LeaderboardContract:", leaderboardContract.address);

  console.log("\nDeploying RewardContract...");
  const RewardContract = await hre.ethers.getContractFactory("RewardContract");
  const rewardContract = await RewardContract.deploy();
  await rewardContract.deployed();
  console.log("RewardContract:", rewardContract.address);

  console.log("\nDeployment complete!");
  console.log("Network:", hre.network.name);

  const deploymentInfo = {
    network: hre.network.name,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    contracts: {
      GameContract: gameContract.address,
      LeaderboardContract: leaderboardContract.address,
      RewardContract: rewardContract.address,
    },
  };

  const fs = require("fs");
  const path = require("path");
  const deploymentsDir = path.join(__dirname, "../deployments");

  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }

  const filename = `${hre.network.name}-${Date.now()}.json`;
  fs.writeFileSync(
    path.join(deploymentsDir, filename),
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("Saved to:", filename);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });

