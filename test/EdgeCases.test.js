const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Edge Cases and Boundary Tests", function () {
  let gameContract;
  let leaderboardContract;
  let rewardContract;
  let owner;
  let player1;
  let player2;
  let kwalaBot;

  beforeEach(async function () {
    [owner, player1, player2, kwalaBot] = await ethers.getSigners();

    const GameContract = await ethers.getContractFactory("GameContract");
    gameContract = await GameContract.deploy();
    await gameContract.deployed();

    const LeaderboardContract = await ethers.getContractFactory("LeaderboardContract");
    leaderboardContract = await LeaderboardContract.deploy();
    await leaderboardContract.deployed();

    const RewardContract = await ethers.getContractFactory("RewardContract");
    rewardContract = await RewardContract.deploy();
    await rewardContract.deployed();

    await rewardContract.setKwalaBotAddress(kwalaBot.address);
  });

  describe("GameContract Edge Cases", function () {
    it("Should handle maximum uint256 points", async function () {
      const maxUint256 = ethers.constants.MaxUint256;
      
      await gameContract.playerWon(player1.address, maxUint256);
      
      const stats = await gameContract.getPlayerStats(player1.address);
      expect(stats.totalPoints).to.equal(maxUint256);
    });

    it("Should handle very large quest IDs", async function () {
      const largeQuestId = ethers.BigNumber.from("999999999999");
      const reward = 100;
      
      await gameContract.questCompleted(player1.address, largeQuestId, reward);
      
      const stats = await gameContract.getPlayerStats(player1.address);
      expect(stats.questsCompleted).to.equal(1);
    });

    it("Should handle very large milestone numbers", async function () {
      const largeMilestone = ethers.BigNumber.from("1000000");
      
      await gameContract.milestoneReached(player1.address, largeMilestone);
      
      const stats = await gameContract.getPlayerStats(player1.address);
      expect(stats.milestonesReached).to.equal(1);
    });

    it("Should handle same player winning multiple times rapidly", async function () {
      for (let i = 0; i < 10; i++) {
        await gameContract.playerWon(player1.address, 10);
      }
      
      const stats = await gameContract.getPlayerStats(player1.address);
      expect(stats.gamesWon).to.equal(10);
      expect(stats.totalPoints).to.equal(100);
    });

    it("Should handle many different players", async function () {
      const signers = await ethers.getSigners();
      const players = signers.slice(1, 11); // 10 players
      
      for (let i = 0; i < players.length; i++) {
        await gameContract.playerWon(players[i].address, 100);
      }
      
      expect(await gameContract.getTotalPlayers()).to.equal(10);
    });

    it("Should handle getting player at boundary indices", async function () {
      await gameContract.playerWon(player1.address, 100);
      await gameContract.playerWon(player2.address, 200);

      // First player (index 0)
      expect(await gameContract.getPlayerAt(0)).to.equal(player1.address);

      // Last player (index 1)
      expect(await gameContract.getPlayerAt(1)).to.equal(player2.address);

      // Out of bounds
      await expect(
        gameContract.getPlayerAt(2)
      ).to.be.revertedWith("Index out of bounds");
    });
  });

  describe("LeaderboardContract Edge Cases", function () {
    it("Should handle maximum leaderboard size (100 players)", async function () {
      const signers = await ethers.getSigners();
      
      // Add 100 players (or as many as we have signers)
      const maxPlayers = Math.min(100, signers.length - 1);
      
      for (let i = 0; i < maxPlayers; i++) {
        await leaderboardContract.updatePlayerRank(
          signers[i + 1].address,
          100 + i
        );
      }
      
      expect(await leaderboardContract.getLeaderboardSize()).to.equal(maxPlayers);
    });

    it("Should handle players with identical scores", async function () {
      const sameScore = 100;

      await leaderboardContract.updatePlayerRank(player1.address, sameScore);
      await leaderboardContract.updatePlayerRank(player2.address, sameScore);

      // Both should be on leaderboard
      expect(await leaderboardContract.isPlayerOnLeaderboard(player1.address)).to.be.true;
      expect(await leaderboardContract.isPlayerOnLeaderboard(player2.address)).to.be.true;

      // Ranks should be assigned (both get valid ranks)
      const rank1 = await leaderboardContract.getPlayerRank(player1.address);
      const rank2 = await leaderboardContract.getPlayerRank(player2.address);

      // Both should have ranks between 1 and 2
      expect(rank1.toNumber()).to.be.greaterThan(0);
      expect(rank1.toNumber()).to.be.lessThanOrEqual(2);
      expect(rank2.toNumber()).to.be.greaterThan(0);
      expect(rank2.toNumber()).to.be.lessThanOrEqual(2);
    });

    it("Should handle score updates from low to very high", async function () {
      // Start with low score
      await leaderboardContract.updatePlayerRank(player1.address, 10);
      await leaderboardContract.updatePlayerRank(player2.address, 100);
      
      expect(await leaderboardContract.getPlayerRank(player1.address)).to.equal(2);
      
      // Update to very high score
      await leaderboardContract.updatePlayerRank(player1.address, 10000);
      
      expect(await leaderboardContract.getPlayerRank(player1.address)).to.equal(1);
    });

    it("Should handle getting top players with various limits", async function () {
      await leaderboardContract.updatePlayerRank(player1.address, 100);
      await leaderboardContract.updatePlayerRank(player2.address, 200);
      
      // Limit = 1
      let topPlayers = await leaderboardContract.getTopPlayers(1);
      expect(topPlayers.length).to.equal(1);
      
      // Limit = 2
      topPlayers = await leaderboardContract.getTopPlayers(2);
      expect(topPlayers.length).to.equal(2);
      
      // Limit > size
      topPlayers = await leaderboardContract.getTopPlayers(100);
      expect(topPlayers.length).to.equal(2);
    });

    it("Should handle rank queries for non-existent players", async function () {
      await leaderboardContract.updatePlayerRank(player1.address, 100);

      // Player not on leaderboard
      expect(await leaderboardContract.isPlayerOnLeaderboard(player2.address)).to.be.false;
      expect(await leaderboardContract.getPlayerScore(player2.address)).to.equal(0);
      expect(await leaderboardContract.getPlayerRank(player2.address)).to.equal(0);
    });

    it("Should handle maximum uint256 score", async function () {
      const maxScore = ethers.constants.MaxUint256;
      
      await leaderboardContract.updatePlayerRank(player1.address, maxScore);
      
      expect(await leaderboardContract.getPlayerScore(player1.address)).to.equal(maxScore);
    });
  });

  describe("RewardContract Edge Cases", function () {
    it("Should handle maximum uint256 reward amount", async function () {
      const maxAmount = ethers.constants.MaxUint256;
      
      await rewardContract.distributeTokenReward(player1.address, maxAmount, "Max reward");
      
      expect(await rewardContract.getPlayerRewards(player1.address)).to.equal(maxAmount);
    });

    it("Should handle very long reward type strings", async function () {
      const longString = "A".repeat(1000);
      
      await rewardContract.mintNFTReward(player1.address, longString);
      
      expect(await rewardContract.getPlayerRewardCount(player1.address)).to.equal(1);
    });

    it("Should handle many rewards for single player", async function () {
      for (let i = 0; i < 50; i++) {
        await rewardContract.distributeTokenReward(player1.address, 10, `Reward ${i}`);
      }
      
      expect(await rewardContract.getPlayerRewardCount(player1.address)).to.equal(50);
      expect(await rewardContract.getPlayerRewards(player1.address)).to.equal(500);
    });

    it("Should handle reward history with limit edge cases", async function () {
      // Add 10 rewards
      for (let i = 0; i < 10; i++) {
        await rewardContract.distributeTokenReward(player1.address, 10, `Reward ${i}`);
      }
      
      // Limit = 1 (minimum)
      let history = await rewardContract.getPlayerRewardHistory(player1.address, 1);
      expect(history.length).to.equal(1);
      
      // Limit = exact count
      history = await rewardContract.getPlayerRewardHistory(player1.address, 10);
      expect(history.length).to.equal(10);
      
      // Limit > count
      history = await rewardContract.getPlayerRewardHistory(player1.address, 100);
      expect(history.length).to.equal(10);
    });

    it("Should handle getting reward at boundary indices", async function () {
      await rewardContract.distributeTokenReward(player1.address, 100, "First");
      await rewardContract.distributeTokenReward(player2.address, 200, "Second");
      
      // First reward (index 0)
      const reward0 = await rewardContract.getRewardAt(0);
      expect(reward0.player).to.equal(player1.address);
      
      // Last reward (index 1)
      const reward1 = await rewardContract.getRewardAt(1);
      expect(reward1.player).to.equal(player2.address);
      
      // Out of bounds
      await expect(
        rewardContract.getRewardAt(2)
      ).to.be.revertedWith("Index out of bounds");
    });

    it("Should handle changing Kwala bot address multiple times", async function () {
      const signers = await ethers.getSigners();
      
      for (let i = 0; i < 5; i++) {
        await rewardContract.setKwalaBotAddress(signers[i + 5].address);
        expect(await rewardContract.kwalaBotAddress()).to.equal(signers[i + 5].address);
      }
    });

    it("Should handle NFT token ID generation for many NFTs", async function () {
      for (let i = 0; i < 20; i++) {
        await rewardContract.mintNFTReward(player1.address, `NFT ${i}`);
      }
      
      // Check that token IDs are sequential
      const history = await rewardContract.getPlayerRewardHistory(player1.address, 20);
      
      for (let i = 0; i < history.length; i++) {
        expect(history[i].amount).to.equal(20 - i); // Reverse order (most recent first)
      }
    });

    it("Should handle empty reward type string edge case", async function () {
      await expect(
        rewardContract.mintNFTReward(player1.address, "")
      ).to.be.revertedWith("Invalid reward type");
    });

    it("Should handle full reward history retrieval with many entries", async function () {
      // Add 100 rewards
      for (let i = 0; i < 100; i++) {
        if (i % 2 === 0) {
          await rewardContract.distributeTokenReward(player1.address, 10, `Token ${i}`);
        } else {
          await rewardContract.mintNFTReward(player1.address, `NFT ${i}`);
        }
      }
      
      const fullHistory = await rewardContract.getFullRewardHistory();
      expect(fullHistory.length).to.equal(100);
      expect(await rewardContract.getRewardHistorySize()).to.equal(100);
    });
  });

  describe("Access Control Edge Cases", function () {
    it("Should prevent non-owner from calling owner functions after ownership", async function () {
      // All contracts should reject non-owner calls
      await expect(
        gameContract.connect(player1).playerWon(player2.address, 100)
      ).to.be.revertedWithCustomError(gameContract, "OwnableUnauthorizedAccount");

      await expect(
        leaderboardContract.connect(player1).updatePlayerRank(player2.address, 100)
      ).to.be.revertedWithCustomError(leaderboardContract, "OwnableUnauthorizedAccount");

      await expect(
        rewardContract.connect(player1).setKwalaBotAddress(kwalaBot.address)
      ).to.be.revertedWithCustomError(rewardContract, "OwnableUnauthorizedAccount");
    });

    it("Should allow only Kwala bot or owner to distribute rewards", async function () {
      // Owner can distribute
      await rewardContract.distributeTokenReward(player1.address, 100, "Owner");
      
      // Kwala bot can distribute
      await rewardContract.connect(kwalaBot).distributeTokenReward(player1.address, 100, "Kwala");
      
      // Random player cannot
      await expect(
        rewardContract.connect(player1).distributeTokenReward(player2.address, 100, "Player")
      ).to.be.revertedWith("Only Kwala or owner can call this");
    });
  });

  describe("Gas Optimization Edge Cases", function () {
    it("Should handle batch operations efficiently", async function () {
      const players = await ethers.getSigners();
      const batchSize = 10;
      
      // Batch game wins
      for (let i = 0; i < batchSize; i++) {
        await gameContract.playerWon(players[i + 1].address, 100);
      }
      
      // Batch leaderboard updates
      for (let i = 0; i < batchSize; i++) {
        await leaderboardContract.updatePlayerRank(players[i + 1].address, 100);
      }
      
      // Batch reward distribution
      for (let i = 0; i < batchSize; i++) {
        await rewardContract.distributeTokenReward(players[i + 1].address, 100, "Batch");
      }
      
      expect(await gameContract.getTotalPlayers()).to.equal(batchSize);
      expect(await leaderboardContract.getLeaderboardSize()).to.equal(batchSize);
      expect(await rewardContract.getTotalRewardsDistributed()).to.equal(1000);
    });
  });

  describe("State Consistency Edge Cases", function () {
    it("Should maintain consistent state across multiple operations", async function () {
      // Complex sequence of operations
      await gameContract.playerWon(player1.address, 100);
      await gameContract.questCompleted(player1.address, 1, 50);
      await gameContract.milestoneReached(player1.address, 1);
      
      const stats = await gameContract.getPlayerStats(player1.address);
      
      // Verify all counters are correct
      expect(stats.gamesWon).to.equal(1);
      expect(stats.questsCompleted).to.equal(1);
      expect(stats.milestonesReached).to.equal(1);
      expect(stats.totalPoints).to.equal(650); // 100 + 50 + 500
    });

    it("Should handle interleaved operations from multiple players", async function () {
      // Interleaved operations
      await gameContract.playerWon(player1.address, 100);
      await gameContract.playerWon(player2.address, 150);
      await gameContract.playerWon(player1.address, 50);
      await gameContract.playerWon(player2.address, 75);
      
      const stats1 = await gameContract.getPlayerStats(player1.address);
      const stats2 = await gameContract.getPlayerStats(player2.address);
      
      expect(stats1.gamesWon).to.equal(2);
      expect(stats1.totalPoints).to.equal(150);
      expect(stats2.gamesWon).to.equal(2);
      expect(stats2.totalPoints).to.equal(225);
    });
  });
});

