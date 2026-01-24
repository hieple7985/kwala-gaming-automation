const hre = require("hardhat");

async function main() {
  console.log("\n=== Kwala Gaming Automation Demo ===\n");

  const [deployer, player1, player2] = await hre.ethers.getSigners();
  
  console.log("Deploying contracts...\n");

  const GameContract = await hre.ethers.getContractFactory("GameContract");
  const gameContract = await GameContract.deploy();
  await gameContract.deployed();
  console.log("✓ GameContract:", gameContract.address);

  const LeaderboardContract = await hre.ethers.getContractFactory("LeaderboardContract");
  const leaderboardContract = await LeaderboardContract.deploy();
  await leaderboardContract.deployed();
  console.log("✓ LeaderboardContract:", leaderboardContract.address);

  const RewardContract = await hre.ethers.getContractFactory("RewardContract");
  const rewardContract = await RewardContract.deploy();
  await rewardContract.deployed();
  console.log("✓ RewardContract:", rewardContract.address);

  await rewardContract.setKwalaBotAddress(deployer.address);
  console.log("\n=== Demo Scenario ===\n");

  console.log("1. Player wins game (150 points)");
  await gameContract.playerWon(player1.address, 150);
  await rewardContract.distributeTokenReward(player1.address, 15000, "Victory");
  await leaderboardContract.updatePlayerRank(player1.address, 150);
  
  const rank = await leaderboardContract.getPlayerRank(player1.address);
  const rewards = await rewardContract.getPlayerRewards(player1.address);
  console.log("   Rank:", rank.toString());
  console.log("   Rewards:", rewards.toString(), "tokens\n");

  console.log("2. Player completes quest");
  await gameContract.questCompleted(player2.address, 1, 500);
  await rewardContract.distributeTokenReward(player2.address, 500, "Quest");
  console.log("   Quest reward: 500 tokens\n");

  console.log("3. Leaderboard update");
  await gameContract.playerWon(player2.address, 200);
  await leaderboardContract.updatePlayerRank(player2.address, 200);
  
  const topPlayers = await leaderboardContract.getTopPlayers(2);
  console.log("   Top players:");
  for (let i = 0; i < topPlayers.length; i++) {
    const addr = topPlayers[i][0] || topPlayers[i].player;
    const score = await leaderboardContract.getPlayerScore(addr);
    console.log(`   #${i + 1}: ${score} points`);
  }

  console.log("\n=== Demo Complete ===\n");
  console.log("Features demonstrated:");
  console.log("✓ Automated reward distribution");
  console.log("✓ Real-time leaderboard");
  console.log("✓ Quest system");
  console.log("✓ Event-driven workflows\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

