// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract RewardContract is Ownable, ReentrancyGuard {

    constructor() Ownable(msg.sender) {}

    event TokenRewardDistributed(
        address indexed player,
        uint256 amount,
        string reason,
        uint256 timestamp
    );

    event NFTRewardMinted(
        address indexed player,
        uint256 tokenId,
        string rewardType,
        uint256 timestamp
    );

    struct Reward {
        address player;
        uint256 amount;
        string rewardType;
        uint256 timestamp;
    }

    Reward[] public rewardHistory;
    mapping(address => uint256) public playerRewards;
    mapping(address => uint256) public playerRewardCount;
    uint256 public totalRewardsDistributed;
    address public kwalaBotAddress;

    modifier onlyKwalaOrOwner() {
        require(
            msg.sender == owner() || msg.sender == kwalaBotAddress,
            "Only Kwala or owner can call this"
        );
        _;
    }

    function setKwalaBotAddress(address _kwalaBotAddress) external onlyOwner {
        require(_kwalaBotAddress != address(0), "Invalid address");
        kwalaBotAddress = _kwalaBotAddress;
    }

    function distributeTokenReward(
        address player,
        uint256 amount,
        string memory reason
    ) external onlyKwalaOrOwner nonReentrant {
        require(player != address(0), "Invalid player address");
        require(amount > 0, "Amount must be greater than 0");

        playerRewards[player] += amount;
        playerRewardCount[player] += 1;
        totalRewardsDistributed += amount;

        rewardHistory.push(Reward({
            player: player,
            amount: amount,
            rewardType: reason,
            timestamp: block.timestamp
        }));

        emit TokenRewardDistributed(player, amount, reason, block.timestamp);
    }

    function mintNFTReward(
        address player,
        string memory rewardType
    ) external onlyKwalaOrOwner nonReentrant {
        require(player != address(0), "Invalid player address");
        require(bytes(rewardType).length > 0, "Invalid reward type");

        uint256 tokenId = rewardHistory.length + 1;
        playerRewardCount[player] += 1;

        rewardHistory.push(Reward({
            player: player,
            amount: tokenId,
            rewardType: rewardType,
            timestamp: block.timestamp
        }));

        emit NFTRewardMinted(player, tokenId, rewardType, block.timestamp);
    }

    function getPlayerRewards(address player) external view returns (uint256) {
        return playerRewards[player];
    }

    function getPlayerRewardCount(address player) external view returns (uint256) {
        return playerRewardCount[player];
    }

    function getTotalRewardsDistributed() external view returns (uint256) {
        return totalRewardsDistributed;
    }

    function getRewardHistorySize() external view returns (uint256) {
        return rewardHistory.length;
    }

    function getRewardAt(uint256 index)
        external
        view
        returns (Reward memory)
    {
        require(index < rewardHistory.length, "Index out of bounds");
        return rewardHistory[index];
    }

    function getPlayerRewardHistory(address player, uint256 limit)
        external
        view
        returns (Reward[] memory)
    {
        require(limit > 0, "Limit must be greater than 0");

        uint256 count = 0;
        for (uint256 i = 0; i < rewardHistory.length; i++) {
            if (rewardHistory[i].player == player) {
                count++;
            }
        }

        uint256 size = limit < count ? limit : count;
        Reward[] memory playerRewardHistory = new Reward[](size);

        uint256 resultIndex = 0;
        for (uint256 i = rewardHistory.length; i > 0 && resultIndex < size; i--) {
            if (rewardHistory[i - 1].player == player) {
                playerRewardHistory[resultIndex] = rewardHistory[i - 1];
                resultIndex++;
            }
        }

        return playerRewardHistory;
    }

    function getFullRewardHistory() external view returns (Reward[] memory) {
        return rewardHistory;
    }
}

