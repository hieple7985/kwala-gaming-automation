const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Integration Tests - Full Workflow", function () {
  let gameContract;
  let leaderboardContract;
  let rewardContract;
  let owner;
  let player1;
  let player2;
  let player3;
  let kwalaBot;

  beforeEach(async function () {
    [owner, player1, player2, player3, kwalaBot] = await ethers.getSigners();

    // Deploy all contracts
    const GameContract = await ethers.getContractFactory("GameContract");
    gameContract = await GameContract.deploy();
    await gameContract.deployed();

    const LeaderboardContract = await ethers.getContractFactory("LeaderboardContract");
    leaderboardContract = await LeaderboardContract.deploy();
    await leaderboardContract.deployed();

    const RewardContract = await ethers.getContractFactory("RewardContract");
    rewardContract = await RewardContract.deploy();
    await rewardContract.deployed();

    // Setup Kwala bot
    await rewardContract.setKwalaBotAddress(kwalaBot.address);
  });

  describe("Complete Game Flow", function () {
    it("Should handle complete player journey: win -> leaderboard -> reward", async function () {
      // Step 1: Player wins a game
      const points = 100;
      await gameContract.playerWon(player1.address, points);
      
      const stats = await gameContract.getPlayerStats(player1.address);
      expect(stats.gamesWon).to.equal(1);
      expect(stats.totalPoints).to.equal(points);

      // Step 2: Update leaderboard
      await leaderboardContract.updatePlayerRank(player1.address, points);
      
      expect(await leaderboardContract.getPlayerRank(player1.address)).to.equal(1);
      expect(await leaderboardContract.getPlayerScore(player1.address)).to.equal(points);

      // Step 3: Distribute reward
      await rewardContract.distributeTokenReward(player1.address, points, "Game won");
      
      expect(await rewardContract.getPlayerRewards(player1.address)).to.equal(points);
    });

    it("Should handle multiple players competing", async function () {
      // Player 1 wins
      await gameContract.playerWon(player1.address, 100);
      await leaderboardContract.updatePlayerRank(player1.address, 100);
      await rewardContract.distributeTokenReward(player1.address, 100, "Win 1");

      // Player 2 wins more
      await gameContract.playerWon(player2.address, 200);
      await leaderboardContract.updatePlayerRank(player2.address, 200);
      await rewardContract.distributeTokenReward(player2.address, 200, "Win 2");

      // Player 3 wins
      await gameContract.playerWon(player3.address, 150);
      await leaderboardContract.updatePlayerRank(player3.address, 150);
      await rewardContract.distributeTokenReward(player3.address, 150, "Win 3");

      // Verify leaderboard order: Player2 (200), Player3 (150), Player1 (100)
      expect(await leaderboardContract.getPlayerRank(player2.address)).to.equal(1);
      expect(await leaderboardContract.getPlayerRank(player3.address)).to.equal(2);
      expect(await leaderboardContract.getPlayerRank(player1.address)).to.equal(3);

      // Verify rewards
      expect(await rewardContract.getPlayerRewards(player1.address)).to.equal(100);
      expect(await rewardContract.getPlayerRewards(player2.address)).to.equal(200);
      expect(await rewardContract.getPlayerRewards(player3.address)).to.equal(150);
    });
  });

  describe("Quest and Milestone Flow", function () {
    it("Should handle quest completion with rewards", async function () {
      const questId = 1;
      const reward = 50;

      // Complete quest
      await gameContract.questCompleted(player1.address, questId, reward);
      
      const stats = await gameContract.getPlayerStats(player1.address);
      expect(stats.questsCompleted).to.equal(1);
      expect(stats.totalPoints).to.equal(reward);

      // Update leaderboard
      await leaderboardContract.updatePlayerRank(player1.address, reward);

      // Distribute reward
      await rewardContract.distributeTokenReward(player1.address, reward, "Quest completed");
      
      expect(await rewardContract.getPlayerRewards(player1.address)).to.equal(reward);
    });

    it("Should handle milestone with NFT reward", async function () {
      const milestone = 5;
      const milestonePoints = milestone * 500;

      // Reach milestone
      await gameContract.milestoneReached(player1.address, milestone);
      
      const stats = await gameContract.getPlayerStats(player1.address);
      expect(stats.milestonesReached).to.equal(1);
      expect(stats.totalPoints).to.equal(milestonePoints);

      // Update leaderboard
      await leaderboardContract.updatePlayerRank(player1.address, milestonePoints);

      // Mint NFT reward
      await rewardContract.mintNFTReward(player1.address, "Milestone 5 Badge");
      
      expect(await rewardContract.getPlayerRewardCount(player1.address)).to.equal(1);
    });

    it("Should handle combined wins, quests, and milestones", async function () {
      // Win game
      await gameContract.playerWon(player1.address, 100);
      
      // Complete quest
      await gameContract.questCompleted(player1.address, 1, 50);
      
      // Reach milestone
      await gameContract.milestoneReached(player1.address, 1);

      const stats = await gameContract.getPlayerStats(player1.address);
      expect(stats.gamesWon).to.equal(1);
      expect(stats.questsCompleted).to.equal(1);
      expect(stats.milestonesReached).to.equal(1);
      expect(stats.totalPoints).to.equal(650); // 100 + 50 + 500

      // Update leaderboard with total points
      await leaderboardContract.updatePlayerRank(player1.address, 650);
      
      // Distribute multiple rewards
      await rewardContract.distributeTokenReward(player1.address, 100, "Game won");
      await rewardContract.distributeTokenReward(player1.address, 50, "Quest completed");
      await rewardContract.mintNFTReward(player1.address, "Milestone 1 Badge");

      expect(await rewardContract.getPlayerRewards(player1.address)).to.equal(150);
      expect(await rewardContract.getPlayerRewardCount(player1.address)).to.equal(3);
    });
  });

  describe("Kwala Bot Automation", function () {
    it("Should allow Kwala bot to distribute rewards automatically", async function () {
      // Game contract records win (owner only)
      await gameContract.playerWon(player1.address, 100);

      // Kwala bot automatically distributes reward
      await rewardContract.connect(kwalaBot).distributeTokenReward(
        player1.address,
        100,
        "Automated reward"
      );

      expect(await rewardContract.getPlayerRewards(player1.address)).to.equal(100);
    });

    it("Should allow Kwala bot to mint NFT rewards", async function () {
      // Milestone reached
      await gameContract.milestoneReached(player1.address, 10);

      // Kwala bot automatically mints NFT
      await rewardContract.connect(kwalaBot).mintNFTReward(
        player1.address,
        "Milestone 10 Legendary Badge"
      );

      expect(await rewardContract.getPlayerRewardCount(player1.address)).to.equal(1);
    });

    it("Should handle multiple automated rewards", async function () {
      // Multiple players win
      await gameContract.playerWon(player1.address, 100);
      await gameContract.playerWon(player2.address, 150);
      await gameContract.playerWon(player3.address, 200);

      // Kwala bot distributes rewards to all
      await rewardContract.connect(kwalaBot).distributeTokenReward(player1.address, 100, "Auto");
      await rewardContract.connect(kwalaBot).distributeTokenReward(player2.address, 150, "Auto");
      await rewardContract.connect(kwalaBot).distributeTokenReward(player3.address, 200, "Auto");

      expect(await rewardContract.getPlayerRewards(player1.address)).to.equal(100);
      expect(await rewardContract.getPlayerRewards(player2.address)).to.equal(150);
      expect(await rewardContract.getPlayerRewards(player3.address)).to.equal(200);
    });
  });

  describe("Leaderboard Competition", function () {
    it("Should handle dynamic rank changes", async function () {
      // Initial rankings
      await gameContract.playerWon(player1.address, 100);
      await leaderboardContract.updatePlayerRank(player1.address, 100);

      await gameContract.playerWon(player2.address, 150);
      await leaderboardContract.updatePlayerRank(player2.address, 150);

      expect(await leaderboardContract.getPlayerRank(player2.address)).to.equal(1);
      expect(await leaderboardContract.getPlayerRank(player1.address)).to.equal(2);

      // Player 1 overtakes
      await gameContract.playerWon(player1.address, 100); // Total: 200
      await leaderboardContract.updatePlayerRank(player1.address, 200);

      expect(await leaderboardContract.getPlayerRank(player1.address)).to.equal(1);
      expect(await leaderboardContract.getPlayerRank(player2.address)).to.equal(2);
    });

    it("Should track top players and distribute rewards accordingly", async function () {
      // Create competition
      await gameContract.playerWon(player1.address, 100);
      await gameContract.playerWon(player2.address, 200);
      await gameContract.playerWon(player3.address, 150);

      await leaderboardContract.updatePlayerRank(player1.address, 100);
      await leaderboardContract.updatePlayerRank(player2.address, 200);
      await leaderboardContract.updatePlayerRank(player3.address, 150);

      // Get top 3
      const topPlayers = await leaderboardContract.getTopPlayers(3);
      expect(topPlayers.length).to.equal(3);

      // Distribute rewards based on rank
      await rewardContract.distributeTokenReward(topPlayers[0].player, 300, "1st place");
      await rewardContract.distributeTokenReward(topPlayers[1].player, 200, "2nd place");
      await rewardContract.distributeTokenReward(topPlayers[2].player, 100, "3rd place");

      // Verify rewards match rankings
      expect(await rewardContract.getPlayerRewards(player2.address)).to.equal(300); // 1st
      expect(await rewardContract.getPlayerRewards(player3.address)).to.equal(200); // 2nd
      expect(await rewardContract.getPlayerRewards(player1.address)).to.equal(100); // 3rd
    });
  });

  describe("Reward History and Analytics", function () {
    it("Should track complete reward history across all players", async function () {
      // Multiple rewards
      await rewardContract.distributeTokenReward(player1.address, 100, "Win 1");
      await rewardContract.distributeTokenReward(player2.address, 150, "Win 2");
      await rewardContract.mintNFTReward(player1.address, "NFT 1");
      await rewardContract.distributeTokenReward(player3.address, 200, "Win 3");

      expect(await rewardContract.getRewardHistorySize()).to.equal(4);
      expect(await rewardContract.getTotalRewardsDistributed()).to.equal(450);

      const fullHistory = await rewardContract.getFullRewardHistory();
      expect(fullHistory.length).to.equal(4);
    });

    it("Should track individual player reward history", async function () {
      // Player 1 gets multiple rewards
      await rewardContract.distributeTokenReward(player1.address, 100, "Win 1");
      await rewardContract.distributeTokenReward(player1.address, 50, "Quest 1");
      await rewardContract.mintNFTReward(player1.address, "Milestone Badge");

      const history = await rewardContract.getPlayerRewardHistory(player1.address, 10);
      expect(history.length).to.equal(3);
      expect(await rewardContract.getPlayerRewardCount(player1.address)).to.equal(3);
    });
  });

  describe("Error Handling in Integration", function () {
    it("Should prevent unauthorized access across contracts", async function () {
      // Only owner can record wins
      await expect(
        gameContract.connect(player1).playerWon(player2.address, 100)
      ).to.be.revertedWithCustomError(gameContract, "OwnableUnauthorizedAccount");

      // Only owner can update leaderboard
      await expect(
        leaderboardContract.connect(player1).updatePlayerRank(player2.address, 100)
      ).to.be.revertedWithCustomError(leaderboardContract, "OwnableUnauthorizedAccount");

      // Only owner or Kwala can distribute rewards
      await expect(
        rewardContract.connect(player1).distributeTokenReward(player2.address, 100, "Test")
      ).to.be.revertedWith("Only Kwala or owner can call this");
    });

    it("Should validate inputs across all contracts", async function () {
      // Invalid addresses
      await expect(
        gameContract.playerWon(ethers.constants.AddressZero, 100)
      ).to.be.revertedWith("Invalid player address");

      await expect(
        leaderboardContract.updatePlayerRank(ethers.constants.AddressZero, 100)
      ).to.be.revertedWith("Invalid player address");

      await expect(
        rewardContract.distributeTokenReward(ethers.constants.AddressZero, 100, "Test")
      ).to.be.revertedWith("Invalid player address");

      // Invalid amounts
      await expect(
        gameContract.playerWon(player1.address, 0)
      ).to.be.revertedWith("Points must be greater than 0");

      await expect(
        leaderboardContract.updatePlayerRank(player1.address, 0)
      ).to.be.revertedWith("Points must be greater than 0");

      await expect(
        rewardContract.distributeTokenReward(player1.address, 0, "Test")
      ).to.be.revertedWith("Amount must be greater than 0");
    });
  });
});

