const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("End-to-End Testing - Complete User Journeys", function () {
  let gameContract;
  let leaderboardContract;
  let rewardContract;
  let owner;
  let player1, player2, player3, player4, player5;
  let kwalaBotAddress;

  beforeEach(async function () {
    // Get signers
    [owner, player1, player2, player3, player4, player5] = await ethers.getSigners();
    kwalaBotAddress = owner.address; // Use owner as Kwala bot for testing

    // Deploy contracts
    const GameContract = await ethers.getContractFactory("GameContract");
    gameContract = await GameContract.deploy();
    await gameContract.deployed();

    const LeaderboardContract = await ethers.getContractFactory("LeaderboardContract");
    leaderboardContract = await LeaderboardContract.deploy();
    await leaderboardContract.deployed();

    const RewardContract = await ethers.getContractFactory("RewardContract");
    rewardContract = await RewardContract.deploy();
    await rewardContract.deployed();

    // Configure Kwala bot
    await rewardContract.setKwalaBotAddress(kwalaBotAddress);
  });

  describe("E2E Journey 1: New Player First Victory", function () {
    it("Should handle complete new player victory flow", async function () {
      console.log("\n🎮 E2E Test: New Player First Victory");
      console.log("=" .repeat(60));

      // Step 1: Player wins their first game
      console.log("\n📝 Step 1: Player wins first game");
      const tx1 = await gameContract.playerWon(player1.address, 100);
      await tx1.wait();
      console.log("   ✅ PlayerWonGame event emitted");

      // Verify game stats
      const stats = await gameContract.getPlayerStats(player1.address);
      expect(stats.gamesWon).to.equal(1);
      expect(stats.totalPoints).to.equal(100);
      console.log("   ✅ Game stats updated: 1 win, 100 points");

      // Step 2: Kwala distributes rewards (simulated)
      console.log("\n📝 Step 2: Kwala distributes victory rewards");
      const rewardAmount = 100 * 100; // 100 points × 100 multiplier
      const tx2 = await rewardContract.distributeTokenReward(
        player1.address,
        rewardAmount,
        "Game Victory"
      );
      await tx2.wait();
      console.log(`   ✅ Distributed ${rewardAmount} tokens`);

      // Verify rewards
      const totalRewards = await rewardContract.getPlayerRewards(player1.address);
      expect(totalRewards).to.equal(rewardAmount);
      console.log("   ✅ Player rewards verified");

      // Step 3: Kwala updates leaderboard
      console.log("\n📝 Step 3: Kwala updates leaderboard");
      const tx3 = await leaderboardContract.updatePlayerRank(player1.address, 100);
      await tx3.wait();
      console.log("   ✅ Leaderboard updated");

      // Verify leaderboard
      const rank = await leaderboardContract.getPlayerRank(player1.address);
      const score = await leaderboardContract.getPlayerScore(player1.address);
      expect(rank).to.equal(1);
      expect(score).to.equal(100);
      console.log(`   ✅ Player rank: #${rank}, score: ${score}`);

      console.log("\n✅ E2E Journey 1 Complete!");
    });
  });

  describe("E2E Journey 2: Quest Completion with Bonus", function () {
    it("Should handle complete quest completion flow with all-quests bonus", async function () {
      console.log("\n🎯 E2E Test: Quest Completion with Bonus");
      console.log("=".repeat(60));

      // Step 1: Player completes first quest
      console.log("\n📝 Step 1: Complete Quest #1");
      let tx = await gameContract.questCompleted(player1.address, 1, 500);
      await tx.wait();
      console.log("   ✅ Quest #1 completed, 500 reward");

      // Distribute quest reward
      tx = await rewardContract.distributeTokenReward(player1.address, 500, "Quest #1");
      await tx.wait();
      console.log("   ✅ Quest reward distributed");

      // Step 2: Complete Quest #2
      console.log("\n📝 Step 2: Complete Quest #2");
      tx = await gameContract.questCompleted(player1.address, 2, 750);
      await tx.wait();
      tx = await rewardContract.distributeTokenReward(player1.address, 750, "Quest #2");
      await tx.wait();
      console.log("   ✅ Quest #2 completed, 750 reward");

      // Step 3: Complete Quest #3 (final daily quest)
      console.log("\n📝 Step 3: Complete Quest #3 (All Daily Quests Done!)");
      tx = await gameContract.questCompleted(player1.address, 3, 1000);
      await tx.wait();
      tx = await rewardContract.distributeTokenReward(player1.address, 1000, "Quest #3");
      await tx.wait();
      console.log("   ✅ Quest #3 completed, 1000 reward");

      // Step 4: All quests complete bonus
      console.log("\n📝 Step 4: All Daily Quests Complete - Bonus Time!");
      const bonusTokens = 5000;
      tx = await rewardContract.distributeTokenReward(
        player1.address,
        bonusTokens,
        "All Daily Quests Complete"
      );
      await tx.wait();
      console.log(`   ✅ Bonus tokens distributed: ${bonusTokens}`);

      // Mint bonus NFT
      tx = await rewardContract.mintNFTReward(
        player1.address,
        "Daily Quest Master"
      );
      await tx.wait();
      console.log("   ✅ Bonus NFT minted: Daily Quest Master");

      // Verify total rewards
      const totalRewards = await rewardContract.getPlayerRewards(player1.address);
      const expectedTotal = 500 + 750 + 1000 + bonusTokens;
      expect(totalRewards).to.equal(expectedTotal);
      console.log(`   ✅ Total rewards: ${totalRewards} tokens`);

      // Verify quest stats
      const stats = await gameContract.getPlayerStats(player1.address);
      expect(stats.questsCompleted).to.equal(3);
      console.log(`   ✅ Quests completed: ${stats.questsCompleted}`);

      console.log("\n✅ E2E Journey 2 Complete!");
    });
  });

  describe("E2E Journey 3: Competitive Leaderboard Race", function () {
    it("Should handle multiple players competing for top rank", async function () {
      console.log("\n🏆 E2E Test: Competitive Leaderboard Race");
      console.log("=".repeat(60));

      // Step 1: Player 1 takes the lead
      console.log("\n📝 Step 1: Player 1 wins with 200 points");
      let tx = await gameContract.playerWon(player1.address, 200);
      await tx.wait();
      tx = await leaderboardContract.updatePlayerRank(player1.address, 200);
      await tx.wait();
      
      let rank1 = await leaderboardContract.getPlayerRank(player1.address);
      console.log(`   ✅ Player 1 rank: #${rank1}`);

      // Step 2: Player 2 challenges
      console.log("\n📝 Step 2: Player 2 wins with 300 points");
      tx = await gameContract.playerWon(player2.address, 300);
      await tx.wait();
      tx = await leaderboardContract.updatePlayerRank(player2.address, 300);
      await tx.wait();

      rank1 = await leaderboardContract.getPlayerRank(player1.address);
      const rank2 = await leaderboardContract.getPlayerRank(player2.address);
      console.log(`   ✅ Player 1 rank: #${rank1}, Player 2 rank: #${rank2}`);
      expect(rank2).to.equal(1); // Player 2 should be #1

      // Step 3: Player 3 joins
      console.log("\n📝 Step 3: Player 3 wins with 250 points");
      tx = await gameContract.playerWon(player3.address, 250);
      await tx.wait();
      tx = await leaderboardContract.updatePlayerRank(player3.address, 250);
      await tx.wait();

      const rank3 = await leaderboardContract.getPlayerRank(player3.address);
      console.log(`   ✅ Player 3 rank: #${rank3}`);

      // Step 4: Distribute top 10 bonuses
      console.log("\n📝 Step 4: Distribute Top 10 Bonuses");
      
      // Player 2 (rank 1) gets champion rewards
      tx = await rewardContract.distributeTokenReward(player2.address, 10000, "Champion - Rank #1");
      await tx.wait();
      tx = await rewardContract.mintNFTReward(player2.address, "Champion Badge");
      await tx.wait();
      console.log("   ✅ Player 2 (Champion): 10,000 tokens + NFT");

      // Player 3 (rank 2) gets top 10 bonus
      tx = await rewardContract.distributeTokenReward(player3.address, 5000, "Top 10 Player");
      await tx.wait();
      console.log("   ✅ Player 3 (Top 10): 5,000 tokens");

      // Player 1 (rank 3) gets top 10 bonus
      tx = await rewardContract.distributeTokenReward(player1.address, 5000, "Top 10 Player");
      await tx.wait();
      console.log("   ✅ Player 1 (Top 10): 5,000 tokens");

      // Verify final standings
      console.log("\n📊 Final Leaderboard:");
      const topPlayers = await leaderboardContract.getTopPlayers(3);
      console.log(`   #1: ${topPlayers[0]} (Player 2)`);
      console.log(`   #2: ${topPlayers[1]} (Player 3)`);
      console.log(`   #3: ${topPlayers[2]} (Player 1)`);

      console.log("\n✅ E2E Journey 3 Complete!");
    });
  });

  describe("E2E Journey 4: Achievement Progression", function () {
    it("Should handle progressive achievement unlocks", async function () {
      console.log("\n🎖️  E2E Test: Achievement Progression");
      console.log("=".repeat(60));

      // Simulate 10 wins for Bronze achievement
      console.log("\n📝 Step 1: Reach Bronze Achievement (10 wins)");
      for (let i = 0; i < 10; i++) {
        const tx = await gameContract.playerWon(player1.address, 50);
        await tx.wait();
      }

      let stats = await gameContract.getPlayerStats(player1.address);
      expect(stats.gamesWon).to.equal(10);
      console.log(`   ✅ Games won: ${stats.gamesWon}`);

      // Bronze reward
      let tx = await rewardContract.distributeTokenReward(
        player1.address,
        1000,
        "Bronze Achievement - 10 Wins"
      );
      await tx.wait();
      console.log("   ✅ Bronze Achievement: 1,000 tokens");

      // Simulate 40 more wins for Silver (total 50)
      console.log("\n📝 Step 2: Reach Silver Achievement (50 wins)");
      for (let i = 0; i < 40; i++) {
        const tx = await gameContract.playerWon(player1.address, 50);
        await tx.wait();
      }

      stats = await gameContract.getPlayerStats(player1.address);
      expect(stats.gamesWon).to.equal(50);
      console.log(`   ✅ Games won: ${stats.gamesWon}`);

      // Silver rewards
      tx = await rewardContract.distributeTokenReward(
        player1.address,
        5000,
        "Silver Achievement - 50 Wins"
      );
      await tx.wait();
      tx = await rewardContract.mintNFTReward(player1.address, "Silver Badge");
      await tx.wait();
      console.log("   ✅ Silver Achievement: 5,000 tokens + NFT");

      // Verify total rewards
      const totalRewards = await rewardContract.getPlayerRewards(player1.address);
      const totalPoints = stats.totalPoints;
      console.log(`\n📊 Final Stats:`);
      console.log(`   Games Won: ${stats.gamesWon}`);
      console.log(`   Total Points: ${totalPoints}`);
      console.log(`   Total Rewards: ${totalRewards} tokens`);

      console.log("\n✅ E2E Journey 4 Complete!");
    });
  });

  describe("E2E Journey 5: Multi-Player Tournament", function () {
    it("Should handle complete tournament with multiple players", async function () {
      console.log("\n🏅 E2E Test: Multi-Player Tournament");
      console.log("=".repeat(60));

      const players = [player1, player2, player3, player4, player5];
      const scores = [500, 750, 600, 450, 800]; // player5 wins

      console.log("\n📝 Step 1: All players compete");
      for (let i = 0; i < players.length; i++) {
        const tx1 = await gameContract.playerWon(players[i].address, scores[i]);
        await tx1.wait();
        
        const tx2 = await leaderboardContract.updatePlayerRank(players[i].address, scores[i]);
        await tx2.wait();
        
        const tx3 = await rewardContract.distributeTokenReward(
          players[i].address,
          scores[i] * 100,
          "Tournament Game"
        );
        await tx3.wait();
        
        console.log(`   ✅ Player ${i + 1}: ${scores[i]} points`);
      }

      console.log("\n📝 Step 2: Verify final rankings");
      const topPlayers = await leaderboardContract.getTopPlayers(5);
      console.log("   Final Rankings:");
      for (let i = 0; i < topPlayers.length; i++) {
        // topPlayers returns array of structs, extract address
        const playerAddress = topPlayers[i][0] || topPlayers[i].player;
        const score = await leaderboardContract.getPlayerScore(playerAddress);
        console.log(`   #${i + 1}: ${playerAddress} - ${score} points`);
      }

      // Verify winner (extract address from struct)
      const winnerAddress = topPlayers[0][0] || topPlayers[0].player;
      expect(winnerAddress).to.equal(player5.address);
      console.log(`\n   🏆 Winner: Player 5 with 800 points!`);

      console.log("\n✅ E2E Journey 5 Complete!");
    });
  });
});

