const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("RewardContract", function () {
  let rewardContract;
  let owner;
  let player1;
  let player2;
  let kwalaBot;

  beforeEach(async function () {
    [owner, player1, player2, kwalaBot] = await ethers.getSigners();

    const RewardContract = await ethers.getContractFactory("RewardContract");
    rewardContract = await RewardContract.deploy();
    await rewardContract.deployed();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await rewardContract.owner()).to.equal(owner.address);
    });

    it("Should start with zero rewards distributed", async function () {
      expect(await rewardContract.getTotalRewardsDistributed()).to.equal(0);
    });

    it("Should start with zero reward history", async function () {
      expect(await rewardContract.getRewardHistorySize()).to.equal(0);
    });
  });

  describe("Kwala Bot Address", function () {
    it("Should set Kwala bot address", async function () {
      await rewardContract.setKwalaBotAddress(kwalaBot.address);
      expect(await rewardContract.kwalaBotAddress()).to.equal(kwalaBot.address);
    });

    it("Should revert if setting zero address", async function () {
      await expect(
        rewardContract.setKwalaBotAddress(ethers.constants.AddressZero)
      ).to.be.revertedWith("Invalid address");
    });

    it("Should revert if not called by owner", async function () {
      await expect(
        rewardContract.connect(player1).setKwalaBotAddress(kwalaBot.address)
      ).to.be.revertedWithCustomError(rewardContract, "OwnableUnauthorizedAccount");
    });
  });

  describe("Distribute Token Reward", function () {
    it("Should distribute token reward by owner", async function () {
      const amount = 100;
      const reason = "Game won";

      const tx = await rewardContract.distributeTokenReward(player1.address, amount, reason);
      const receipt = await tx.wait();

      expect(receipt.events?.length).to.be.greaterThan(0);

      expect(await rewardContract.getPlayerRewards(player1.address)).to.equal(amount);
      expect(await rewardContract.getPlayerRewardCount(player1.address)).to.equal(1);
      expect(await rewardContract.getTotalRewardsDistributed()).to.equal(amount);
    });

    it("Should distribute token reward by Kwala bot", async function () {
      await rewardContract.setKwalaBotAddress(kwalaBot.address);

      const amount = 100;
      const reason = "Quest completed";

      const tx = await rewardContract.connect(kwalaBot).distributeTokenReward(player1.address, amount, reason);
      const receipt = await tx.wait();

      expect(receipt.events?.length).to.be.greaterThan(0);
      expect(await rewardContract.getPlayerRewards(player1.address)).to.equal(amount);
    });

    it("Should accumulate rewards for multiple distributions", async function () {
      await rewardContract.distributeTokenReward(player1.address, 100, "Win 1");
      await rewardContract.distributeTokenReward(player1.address, 150, "Win 2");
      
      expect(await rewardContract.getPlayerRewards(player1.address)).to.equal(250);
      expect(await rewardContract.getPlayerRewardCount(player1.address)).to.equal(2);
      expect(await rewardContract.getTotalRewardsDistributed()).to.equal(250);
    });

    it("Should add to reward history", async function () {
      await rewardContract.distributeTokenReward(player1.address, 100, "Test");
      
      expect(await rewardContract.getRewardHistorySize()).to.equal(1);
      
      const reward = await rewardContract.getRewardAt(0);
      expect(reward.player).to.equal(player1.address);
      expect(reward.amount).to.equal(100);
      expect(reward.rewardType).to.equal("Test");
    });

    it("Should revert if player address is zero", async function () {
      await expect(
        rewardContract.distributeTokenReward(ethers.constants.AddressZero, 100, "Test")
      ).to.be.revertedWith("Invalid player address");
    });

    it("Should revert if amount is zero", async function () {
      await expect(
        rewardContract.distributeTokenReward(player1.address, 0, "Test")
      ).to.be.revertedWith("Amount must be greater than 0");
    });

    it("Should revert if not called by owner or Kwala", async function () {
      await expect(
        rewardContract.connect(player1).distributeTokenReward(player2.address, 100, "Test")
      ).to.be.revertedWith("Only Kwala or owner can call this");
    });
  });

  describe("Mint NFT Reward", function () {
    it("Should mint NFT reward by owner", async function () {
      const rewardType = "Legendary Sword";

      const tx = await rewardContract.mintNFTReward(player1.address, rewardType);
      const receipt = await tx.wait();

      expect(receipt.events?.length).to.be.greaterThan(0);
      expect(await rewardContract.getPlayerRewardCount(player1.address)).to.equal(1);
    });

    it("Should mint NFT reward by Kwala bot", async function () {
      await rewardContract.setKwalaBotAddress(kwalaBot.address);

      const rewardType = "Epic Shield";

      const tx = await rewardContract.connect(kwalaBot).mintNFTReward(player1.address, rewardType);
      const receipt = await tx.wait();

      expect(receipt.events?.length).to.be.greaterThan(0);
    });

    it("Should generate unique token IDs", async function () {
      await rewardContract.mintNFTReward(player1.address, "NFT 1");
      await rewardContract.mintNFTReward(player2.address, "NFT 2");
      
      const reward1 = await rewardContract.getRewardAt(0);
      const reward2 = await rewardContract.getRewardAt(1);
      
      expect(reward1.amount).to.equal(1); // Token ID
      expect(reward2.amount).to.equal(2); // Token ID
    });

    it("Should revert if player address is zero", async function () {
      await expect(
        rewardContract.mintNFTReward(ethers.constants.AddressZero, "Test")
      ).to.be.revertedWith("Invalid player address");
    });

    it("Should revert if reward type is empty", async function () {
      await expect(
        rewardContract.mintNFTReward(player1.address, "")
      ).to.be.revertedWith("Invalid reward type");
    });

    it("Should revert if not called by owner or Kwala", async function () {
      await expect(
        rewardContract.connect(player1).mintNFTReward(player2.address, "Test")
      ).to.be.revertedWith("Only Kwala or owner can call this");
    });
  });

  describe("View Functions", function () {
    beforeEach(async function () {
      await rewardContract.distributeTokenReward(player1.address, 100, "Win 1");
      await rewardContract.distributeTokenReward(player1.address, 50, "Win 2");
      await rewardContract.mintNFTReward(player1.address, "NFT 1");
      await rewardContract.distributeTokenReward(player2.address, 200, "Win 3");
    });

    it("Should return correct player rewards", async function () {
      expect(await rewardContract.getPlayerRewards(player1.address)).to.equal(150);
      expect(await rewardContract.getPlayerRewards(player2.address)).to.equal(200);
    });

    it("Should return correct player reward count", async function () {
      expect(await rewardContract.getPlayerRewardCount(player1.address)).to.equal(3);
      expect(await rewardContract.getPlayerRewardCount(player2.address)).to.equal(1);
    });

    it("Should return correct total rewards distributed", async function () {
      expect(await rewardContract.getTotalRewardsDistributed()).to.equal(350);
    });

    it("Should return correct reward history size", async function () {
      expect(await rewardContract.getRewardHistorySize()).to.equal(4);
    });

    it("Should return reward at index", async function () {
      const reward = await rewardContract.getRewardAt(0);
      expect(reward.player).to.equal(player1.address);
      expect(reward.amount).to.equal(100);
      expect(reward.rewardType).to.equal("Win 1");
    });

    it("Should return player reward history", async function () {
      const history = await rewardContract.getPlayerRewardHistory(player1.address, 10);
      expect(history.length).to.equal(3);
      // Most recent first
      expect(history[0].rewardType).to.equal("NFT 1");
      expect(history[1].rewardType).to.equal("Win 2");
      expect(history[2].rewardType).to.equal("Win 1");
    });

    it("Should limit player reward history", async function () {
      const history = await rewardContract.getPlayerRewardHistory(player1.address, 2);
      expect(history.length).to.equal(2);
    });

    it("Should return full reward history", async function () {
      const fullHistory = await rewardContract.getFullRewardHistory();
      expect(fullHistory.length).to.equal(4);
    });

    it("Should revert when getting reward at invalid index", async function () {
      await expect(
        rewardContract.getRewardAt(999)
      ).to.be.revertedWith("Index out of bounds");
    });

    it("Should revert when limit is zero", async function () {
      await expect(
        rewardContract.getPlayerRewardHistory(player1.address, 0)
      ).to.be.revertedWith("Limit must be greater than 0");
    });
  });

  describe("Multiple Players", function () {
    it("Should handle rewards for multiple players", async function () {
      await rewardContract.distributeTokenReward(player1.address, 100, "P1 Win");
      await rewardContract.distributeTokenReward(player2.address, 200, "P2 Win");
      await rewardContract.mintNFTReward(player1.address, "P1 NFT");
      
      expect(await rewardContract.getPlayerRewards(player1.address)).to.equal(100);
      expect(await rewardContract.getPlayerRewards(player2.address)).to.equal(200);
      expect(await rewardContract.getPlayerRewardCount(player1.address)).to.equal(2);
      expect(await rewardContract.getPlayerRewardCount(player2.address)).to.equal(1);
    });
  });
});

