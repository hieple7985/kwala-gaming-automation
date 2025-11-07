// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract GameContract is Ownable, ReentrancyGuard {

    constructor() Ownable(msg.sender) {}

    event PlayerWonGame(
        address indexed player,
        uint256 points,
        uint256 timestamp
    );

    event QuestCompleted(
        address indexed player,
        uint256 indexed questId,
        uint256 reward,
        uint256 timestamp
    );

    event MilestoneReached(
        address indexed player,
        uint256 milestone,
        uint256 timestamp
    );

    struct PlayerStats {
        uint256 gamesWon;
        uint256 totalPoints;
        uint256 questsCompleted;
        uint256 milestonesReached;
        uint256 lastGameTime;
    }

    mapping(address => PlayerStats) public playerStats;
    address[] public players;
    mapping(address => bool) public playerExists;

    function playerWon(address player, uint256 points) external onlyOwner nonReentrant {
        require(player != address(0), "Invalid player address");
        require(points > 0, "Points must be greater than 0");

        if (!playerExists[player]) {
            players.push(player);
            playerExists[player] = true;
        }

        playerStats[player].gamesWon += 1;
        playerStats[player].totalPoints += points;
        playerStats[player].lastGameTime = block.timestamp;

        emit PlayerWonGame(player, points, block.timestamp);
    }

    function questCompleted(
        address player,
        uint256 questId,
        uint256 reward
    ) external onlyOwner nonReentrant {
        require(player != address(0), "Invalid player address");
        require(questId > 0, "Invalid quest ID");
        require(reward > 0, "Reward must be greater than 0");

        if (!playerExists[player]) {
            players.push(player);
            playerExists[player] = true;
        }

        playerStats[player].questsCompleted += 1;
        playerStats[player].totalPoints += reward;

        emit QuestCompleted(player, questId, reward, block.timestamp);
    }

    function milestoneReached(
        address player,
        uint256 milestone
    ) external onlyOwner nonReentrant {
        require(player != address(0), "Invalid player address");
        require(milestone > 0, "Milestone must be greater than 0");

        if (!playerExists[player]) {
            players.push(player);
            playerExists[player] = true;
        }

        playerStats[player].milestonesReached += 1;
        playerStats[player].totalPoints += milestone * 500;

        emit MilestoneReached(player, milestone, block.timestamp);
    }

    function getPlayerStats(address player)
        external
        view
        returns (PlayerStats memory stats)
    {
        return playerStats[player];
    }

    function getTotalPlayers() external view returns (uint256) {
        return players.length;
    }

    function getPlayerAt(uint256 index) external view returns (address) {
        require(index < players.length, "Index out of bounds");
        return players[index];
    }

    function getPlayerPoints(address player) external view returns (uint256) {
        return playerStats[player].totalPoints;
    }

    function getPlayerGamesWon(address player) external view returns (uint256) {
        return playerStats[player].gamesWon;
    }

    function getPlayerQuestsCompleted(address player) external view returns (uint256) {
        return playerStats[player].questsCompleted;
    }

    function getPlayerMilestonesReached(address player) external view returns (uint256) {
        return playerStats[player].milestonesReached;
    }
}

