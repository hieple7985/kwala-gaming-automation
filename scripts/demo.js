const hre = require("hardhat");

async function main() {
  console.log("\nGaming Automation Demo\n");

  const [deployer, player1, player2, player3] = await hre.ethers.getSigners();

  console.log("Accounts:");
  console.log("Deployer:", deployer.address);
  console.log("Player 1:", player1.address);
  console.log("Player 2:", player2.address);
  console.log("Player 3:", player3.address, "\n");

  console.log("Deploying contracts...\n");

  const GameContract = await hre.ethers.getContractFactory("GameContract");
  const gameContract = await GameContract.deploy();
  await gameContract.deployed();
  console.log("GameContract:", gameContract.address);

  const LeaderboardContract = await hre.ethers.getContractFactory("LeaderboardContract");
  const leaderboardContract = await LeaderboardContract.deploy();
  await leaderboardContract.deployed();
  console.log("LeaderboardContract:", leaderboardContract.address);

  const RewardContract = await hre.ethers.getContractFactory("RewardContract");
  const rewardContract = await RewardContract.deploy();
  await rewardContract.deployed();
  console.log("RewardContract:", rewardContract.address);

  console.log("\nConfiguring Kwala bot...");
  const tx = await rewardContract.setKwalaBotAddress(deployer.address);
  await tx.wait();
  console.log("Done\n");

  console.log("Scenario 1: Player Victory\n");

  console.log("Player 1 wins with 150 points...");
  const tx1 = await gameContract.playerWon(player1.address, 150);
  await tx1.wait();
  console.log("Event emitted");

  console.log("\nKwala workflow triggered:");
  console.log("- Distributing 15,000 tokens");

  const tx2 = await rewardContract.distributeTokenReward(
    player1.address,
    15000,
    "Game Victory"
  );
  await tx2.wait();
  console.log("- Tokens distributed");

  console.log("- Updating leaderboard");
  const tx3 = await leaderboardContract.updatePlayerRank(player1.address, 150);
  await tx3.wait();
  console.log("- Leaderboard updated");

  const rank1 = await leaderboardContract.getPlayerRank(player1.address);
  const rewards1 = await rewardContract.getPlayerRewards(player1.address);
  console.log("\nResults:");
  console.log("Rank:", rank1);
  console.log("Rewards:", rewards1, "tokens\n");

  console.log("Scenario 2: Quest Completion\n");

  console.log("Player 2 completes quests...");

  let tx4 = await gameContract.questCompleted(player2.address, 1, 500);
  await tx4.wait();
  tx4 = await rewardContract.distributeTokenReward(player2.address, 500, "Quest #1");
  await tx4.wait();
  console.log("Quest 1: 500 tokens");

  let tx5 = await gameContract.questCompleted(player2.address, 2, 750);
  await tx5.wait();
  tx5 = await rewardContract.distributeTokenReward(player2.address, 750, "Quest #2");
  await tx5.wait();
  console.log("Quest 2: 750 tokens");

  let tx6 = await gameContract.questCompleted(player2.address, 3, 1000);
  await tx6.wait();
  tx6 = await rewardContract.distributeTokenReward(player2.address, 1000, "Quest #3");
  await tx6.wait();
  console.log("Quest 3: 1,000 tokens");

  console.log("\nAll quests complete - bonus triggered:");
  const tx7 = await rewardContract.distributeTokenReward(
    player2.address,
    5000,
    "All Daily Quests Complete"
  );
  await tx7.wait();
  console.log("Bonus: 5,000 tokens");

  const tx8 = await rewardContract.mintNFTReward(player2.address, "Daily Quest Master");
  await tx8.wait();
  console.log("NFT minted");

  const rewards2 = await rewardContract.getPlayerRewards(player2.address);
  console.log("\nTotal:", rewards2, "tokens + 1 NFT\n");

  console.log("Scenario 3: Leaderboard Competition\n");

  let tx9 = await gameContract.playerWon(player3.address, 200);
  await tx9.wait();
  tx9 = await leaderboardContract.updatePlayerRank(player3.address, 200);
  await tx9.wait();
  console.log("Player 3: 200 points");

  let tx10 = await gameContract.playerWon(player1.address, 100);
  await tx10.wait();
  tx10 = await leaderboardContract.updatePlayerRank(player1.address, 100);
  await tx10.wait();
  console.log("Player 1: +100 points");

  console.log("\nLeaderboard:");
  const topPlayers = await leaderboardContract.getTopPlayers(3);
  for (let i = 0; i < topPlayers.length; i++) {
    const playerAddress = topPlayers[i][0] || topPlayers[i].player;
    const score = await leaderboardContract.getPlayerScore(playerAddress);
    const playerName = playerAddress === player1.address ? "Player 1" :
                       playerAddress === player2.address ? "Player 2" :
                       playerAddress === player3.address ? "Player 3" : "Unknown";
    console.log(`#${i + 1}: ${playerName} - ${score} points`);
  }

  console.log("\nChampion rewards:");
  const champion = topPlayers[0][0] || topPlayers[0].player;
  const championName = champion === player1.address ? "Player 1" : champion === player3.address ? "Player 3" : "Unknown";
  console.log("Champion:", championName);
  console.log("Distributing 10,000 tokens");
  const tx11 = await rewardContract.distributeTokenReward(champion, 10000, "Champion");
  await tx11.wait();
  console.log("Tokens distributed");

  const tx12 = await rewardContract.mintNFTReward(champion, "Champion Badge");
  await tx12.wait();
  console.log("NFT minted\n");

  console.log("Scenario 4: Achievement System\n");

  console.log("Simulating wins for Player 1...");
  for (let i = 0; i < 7; i++) {
    const tx = await gameContract.playerWon(player1.address, 50);
    await tx.wait();
  }

  const stats = await gameContract.getPlayerStats(player1.address);
  console.log("Total wins:", stats.gamesWon);

  console.log("\nBronze achievement unlocked!");
  const tx13 = await rewardContract.distributeTokenReward(
    player1.address,
    1000,
    "Bronze Achievement"
  );
  await tx13.wait();
  console.log("Reward distributed\n");

  console.log("Demo complete!\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Demo failed:", error);
    process.exit(1);
  });

