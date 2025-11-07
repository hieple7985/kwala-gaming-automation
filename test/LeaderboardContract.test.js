const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("LeaderboardContract", function () {
  let leaderboardContract;
  let owner;
  let player1;
  let player2;
  let player3;

  beforeEach(async function () {
    [owner, player1, player2, player3] = await ethers.getSigners();

    const LeaderboardContract = await ethers.getContractFactory("LeaderboardContract");
    leaderboardContract = await LeaderboardContract.deploy();
    await leaderboardContract.deployed();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await leaderboardContract.owner()).to.equal(owner.address);
    });

    it("Should start with empty leaderboard", async function () {
      expect(await leaderboardContract.getLeaderboardSize()).to.equal(0);
    });

    it("Should have correct max leaderboard size", async function () {
      expect(await leaderboardContract.MAX_LEADERBOARD_SIZE()).to.equal(100);
    });
  });

  describe("Update Player Rank", function () {
    it("Should add new player to leaderboard", async function () {
      const points = 100;

      const tx = await leaderboardContract.updatePlayerRank(player1.address, points);
      const receipt = await tx.wait();

      expect(receipt.events?.length).to.be.greaterThan(0);

      expect(await leaderboardContract.getLeaderboardSize()).to.equal(1);
      expect(await leaderboardContract.getPlayerScore(player1.address)).to.equal(points);
      expect(await leaderboardContract.getPlayerRank(player1.address)).to.equal(1);
    });

    it("Should emit NewTopPlayer event for rank 1", async function () {
      const tx = await leaderboardContract.updatePlayerRank(player1.address, 100);
      const receipt = await tx.wait();

      const newTopPlayerEvent = receipt.events?.find(e => e.event === "NewTopPlayer");
      expect(newTopPlayerEvent).to.not.be.undefined;
    });

    it("Should update existing player score", async function () {
      await leaderboardContract.updatePlayerRank(player1.address, 100);
      await leaderboardContract.updatePlayerRank(player1.address, 50);
      
      expect(await leaderboardContract.getPlayerScore(player1.address)).to.equal(150);
    });

    it("Should sort players by score", async function () {
      await leaderboardContract.updatePlayerRank(player1.address, 100);
      await leaderboardContract.updatePlayerRank(player2.address, 200);
      await leaderboardContract.updatePlayerRank(player3.address, 150);
      
      const topPlayers = await leaderboardContract.getTopPlayers(3);
      expect(topPlayers[0].player).to.equal(player2.address);
      expect(topPlayers[0].score).to.equal(200);
      expect(topPlayers[1].player).to.equal(player3.address);
      expect(topPlayers[1].score).to.equal(150);
      expect(topPlayers[2].player).to.equal(player1.address);
      expect(topPlayers[2].score).to.equal(100);
    });

    it("Should update ranks correctly", async function () {
      await leaderboardContract.updatePlayerRank(player1.address, 100);
      await leaderboardContract.updatePlayerRank(player2.address, 200);
      
      expect(await leaderboardContract.getPlayerRank(player2.address)).to.equal(1);
      expect(await leaderboardContract.getPlayerRank(player1.address)).to.equal(2);
    });

    it("Should revert if player address is zero", async function () {
      await expect(
        leaderboardContract.updatePlayerRank(ethers.constants.AddressZero, 100)
      ).to.be.revertedWith("Invalid player address");
    });

    it("Should revert if points are zero", async function () {
      await expect(
        leaderboardContract.updatePlayerRank(player1.address, 0)
      ).to.be.revertedWith("Points must be greater than 0");
    });

    it("Should revert if not called by owner", async function () {
      await expect(
        leaderboardContract.connect(player1).updatePlayerRank(player2.address, 100)
      ).to.be.revertedWithCustomError(leaderboardContract, "OwnableUnauthorizedAccount");
    });
  });

  describe("View Functions", function () {
    beforeEach(async function () {
      await leaderboardContract.updatePlayerRank(player1.address, 100);
      await leaderboardContract.updatePlayerRank(player2.address, 200);
      await leaderboardContract.updatePlayerRank(player3.address, 150);
    });

    it("Should return correct top players", async function () {
      const topPlayers = await leaderboardContract.getTopPlayers(2);
      expect(topPlayers.length).to.equal(2);
      expect(topPlayers[0].player).to.equal(player2.address);
      expect(topPlayers[1].player).to.equal(player3.address);
    });

    it("Should return all players if limit exceeds size", async function () {
      const topPlayers = await leaderboardContract.getTopPlayers(10);
      expect(topPlayers.length).to.equal(3);
    });

    it("Should return player at specific rank", async function () {
      const playerAtRank1 = await leaderboardContract.getPlayerAtRank(1);
      expect(playerAtRank1.player).to.equal(player2.address);
      expect(playerAtRank1.score).to.equal(200);
      expect(playerAtRank1.rank).to.equal(1);
    });

    it("Should return full leaderboard", async function () {
      const fullLeaderboard = await leaderboardContract.getFullLeaderboard();
      expect(fullLeaderboard.length).to.equal(3);
    });

    it("Should check if player is on leaderboard", async function () {
      expect(await leaderboardContract.isPlayerOnLeaderboard(player1.address)).to.be.true;
      expect(await leaderboardContract.isPlayerOnLeaderboard(owner.address)).to.be.false;
    });

    it("Should revert when getting player at invalid rank", async function () {
      await expect(
        leaderboardContract.getPlayerAtRank(0)
      ).to.be.revertedWith("Invalid rank");

      await expect(
        leaderboardContract.getPlayerAtRank(999)
      ).to.be.revertedWith("Invalid rank");
    });

    it("Should revert when limit is zero", async function () {
      await expect(
        leaderboardContract.getTopPlayers(0)
      ).to.be.revertedWith("Limit must be greater than 0");
    });
  });

  describe("Rank Updates", function () {
    it("Should update rank when player overtakes another", async function () {
      await leaderboardContract.updatePlayerRank(player1.address, 100);
      await leaderboardContract.updatePlayerRank(player2.address, 50);
      
      expect(await leaderboardContract.getPlayerRank(player1.address)).to.equal(1);
      expect(await leaderboardContract.getPlayerRank(player2.address)).to.equal(2);
      
      // Player 2 overtakes Player 1
      await leaderboardContract.updatePlayerRank(player2.address, 100);
      
      expect(await leaderboardContract.getPlayerRank(player2.address)).to.equal(1);
      expect(await leaderboardContract.getPlayerRank(player1.address)).to.equal(2);
    });

    it("Should emit NewTopPlayer when new player reaches rank 1", async function () {
      await leaderboardContract.updatePlayerRank(player1.address, 100);

      const tx = await leaderboardContract.updatePlayerRank(player2.address, 200);
      const receipt = await tx.wait();

      const newTopPlayerEvent = receipt.events?.find(e => e.event === "NewTopPlayer");
      expect(newTopPlayerEvent).to.not.be.undefined;
    });
  });
});

