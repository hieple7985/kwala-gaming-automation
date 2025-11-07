const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("GameContract", function () {
  let gameContract;
  let owner;
  let player1;
  let player2;

  beforeEach(async function () {
    [owner, player1, player2] = await ethers.getSigners();

    const GameContract = await ethers.getContractFactory("GameContract");
    gameContract = await GameContract.deploy();
    await gameContract.deployed();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await gameContract.owner()).to.equal(owner.address);
    });

    it("Should start with zero players", async function () {
      expect(await gameContract.getTotalPlayers()).to.equal(0);
    });
  });

  describe("Player Won", function () {
    it("Should record a player win", async function () {
      const points = 100;

      const tx = await gameContract.playerWon(player1.address, points);
      const receipt = await tx.wait();

      expect(receipt.events?.length).to.be.greaterThan(0);
      expect(receipt.events?.[0].event).to.equal("PlayerWonGame");

      const stats = await gameContract.getPlayerStats(player1.address);
      expect(stats.gamesWon).to.equal(1);
      expect(stats.totalPoints).to.equal(points);
    });

    it("Should add player to players list", async function () {
      await gameContract.playerWon(player1.address, 100);
      
      expect(await gameContract.getTotalPlayers()).to.equal(1);
      expect(await gameContract.getPlayerAt(0)).to.equal(player1.address);
      expect(await gameContract.playerExists(player1.address)).to.be.true;
    });

    it("Should accumulate points for multiple wins", async function () {
      await gameContract.playerWon(player1.address, 100);
      await gameContract.playerWon(player1.address, 150);
      
      const stats = await gameContract.getPlayerStats(player1.address);
      expect(stats.gamesWon).to.equal(2);
      expect(stats.totalPoints).to.equal(250);
    });

    it("Should revert if player address is zero", async function () {
      await expect(
        gameContract.playerWon(ethers.constants.AddressZero, 100)
      ).to.be.revertedWith("Invalid player address");
    });

    it("Should revert if points are zero", async function () {
      await expect(
        gameContract.playerWon(player1.address, 0)
      ).to.be.revertedWith("Points must be greater than 0");
    });

    it("Should revert if not called by owner", async function () {
      await expect(
        gameContract.connect(player1).playerWon(player2.address, 100)
      ).to.be.revertedWithCustomError(gameContract, "OwnableUnauthorizedAccount");
    });
  });

  describe("Quest Completed", function () {
    it("Should record a quest completion", async function () {
      const questId = 1;
      const reward = 50;

      const tx = await gameContract.questCompleted(player1.address, questId, reward);
      const receipt = await tx.wait();

      expect(receipt.events?.length).to.be.greaterThan(0);
      expect(receipt.events?.[0].event).to.equal("QuestCompleted");

      const stats = await gameContract.getPlayerStats(player1.address);
      expect(stats.questsCompleted).to.equal(1);
      expect(stats.totalPoints).to.equal(reward);
    });

    it("Should revert if quest ID is zero", async function () {
      await expect(
        gameContract.questCompleted(player1.address, 0, 50)
      ).to.be.revertedWith("Invalid quest ID");
    });

    it("Should revert if reward is zero", async function () {
      await expect(
        gameContract.questCompleted(player1.address, 1, 0)
      ).to.be.revertedWith("Reward must be greater than 0");
    });
  });

  describe("Milestone Reached", function () {
    it("Should record a milestone", async function () {
      const milestone = 1;

      const tx = await gameContract.milestoneReached(player1.address, milestone);
      const receipt = await tx.wait();

      expect(receipt.events?.length).to.be.greaterThan(0);
      expect(receipt.events?.[0].event).to.equal("MilestoneReached");

      const stats = await gameContract.getPlayerStats(player1.address);
      expect(stats.milestonesReached).to.equal(1);
      expect(stats.totalPoints).to.equal(milestone * 500);
    });

    it("Should revert if milestone is zero", async function () {
      await expect(
        gameContract.milestoneReached(player1.address, 0)
      ).to.be.revertedWith("Milestone must be greater than 0");
    });
  });

  describe("View Functions", function () {
    beforeEach(async function () {
      await gameContract.playerWon(player1.address, 100);
      await gameContract.questCompleted(player1.address, 1, 50);
      await gameContract.milestoneReached(player1.address, 1);
    });

    it("Should return correct player points", async function () {
      expect(await gameContract.getPlayerPoints(player1.address)).to.equal(650); // 100 + 50 + 500
    });

    it("Should return correct games won", async function () {
      expect(await gameContract.getPlayerGamesWon(player1.address)).to.equal(1);
    });

    it("Should return correct quests completed", async function () {
      expect(await gameContract.getPlayerQuestsCompleted(player1.address)).to.equal(1);
    });

    it("Should return correct milestones reached", async function () {
      expect(await gameContract.getPlayerMilestonesReached(player1.address)).to.equal(1);
    });

    it("Should revert when getting player at invalid index", async function () {
      await expect(
        gameContract.getPlayerAt(999)
      ).to.be.revertedWith("Index out of bounds");
    });
  });

  describe("Multiple Players", function () {
    it("Should handle multiple players correctly", async function () {
      await gameContract.playerWon(player1.address, 100);
      await gameContract.playerWon(player2.address, 200);
      
      expect(await gameContract.getTotalPlayers()).to.equal(2);
      expect(await gameContract.getPlayerPoints(player1.address)).to.equal(100);
      expect(await gameContract.getPlayerPoints(player2.address)).to.equal(200);
    });
  });
});

