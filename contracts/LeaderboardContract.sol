// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

contract LeaderboardContract is Ownable {

    constructor() Ownable(msg.sender) {}

    event PlayerRankUpdated(
        address indexed player,
        uint256 newRank,
        uint256 totalPoints,
        uint256 timestamp
    );

    event NewTopPlayer(
        address indexed player,
        uint256 rank,
        uint256 timestamp
    );

    struct PlayerRank {
        address player;
        uint256 score;
        uint256 rank;
        uint256 lastUpdated;
    }

    PlayerRank[] public leaderboard;
    mapping(address => uint256) public playerScores;
    mapping(address => uint256) public playerRanks;
    uint256 public constant MAX_LEADERBOARD_SIZE = 100;

    function updatePlayerRank(address player, uint256 points)
        external
        onlyOwner
    {
        require(player != address(0), "Invalid player address");
        require(points > 0, "Points must be greater than 0");

        playerScores[player] += points;
        uint256 newScore = playerScores[player];

        bool playerFound = false;
        for (uint256 i = 0; i < leaderboard.length; i++) {
            if (leaderboard[i].player == player) {
                leaderboard[i].score = newScore;
                leaderboard[i].lastUpdated = block.timestamp;
                playerFound = true;
                break;
            }
        }

        if (!playerFound) {
            if (leaderboard.length < MAX_LEADERBOARD_SIZE) {
                leaderboard.push(PlayerRank({
                    player: player,
                    score: newScore,
                    rank: leaderboard.length + 1,
                    lastUpdated: block.timestamp
                }));
            }
        }

        _sortLeaderboard();
        _updateRanks();

        emit PlayerRankUpdated(player, playerRanks[player], newScore, block.timestamp);

        if (playerRanks[player] == 1) {
            emit NewTopPlayer(player, 1, block.timestamp);
        }
    }

    function _sortLeaderboard() internal {
        uint256 n = leaderboard.length;
        for (uint256 i = 0; i < n; i++) {
            for (uint256 j = i + 1; j < n; j++) {
                if (leaderboard[i].score < leaderboard[j].score) {
                    PlayerRank memory temp = leaderboard[i];
                    leaderboard[i] = leaderboard[j];
                    leaderboard[j] = temp;
                }
            }
        }
    }

    function _updateRanks() internal {
        for (uint256 i = 0; i < leaderboard.length; i++) {
            leaderboard[i].rank = i + 1;
            playerRanks[leaderboard[i].player] = i + 1;
        }
    }

    function getTopPlayers(uint256 limit)
        external
        view
        returns (PlayerRank[] memory)
    {
        require(limit > 0, "Limit must be greater than 0");

        uint256 size = limit < leaderboard.length ? limit : leaderboard.length;
        PlayerRank[] memory topPlayers = new PlayerRank[](size);

        for (uint256 i = 0; i < size; i++) {
            topPlayers[i] = leaderboard[i];
        }

        return topPlayers;
    }

    function getPlayerRank(address player) external view returns (uint256) {
        return playerRanks[player];
    }

    function getPlayerScore(address player) external view returns (uint256) {
        return playerScores[player];
    }

    function getLeaderboardSize() external view returns (uint256) {
        return leaderboard.length;
    }

    function getPlayerAtRank(uint256 rank)
        external
        view
        returns (PlayerRank memory)
    {
        require(rank > 0 && rank <= leaderboard.length, "Invalid rank");
        return leaderboard[rank - 1];
    }

    function getFullLeaderboard() external view returns (PlayerRank[] memory) {
        return leaderboard;
    }

    function isPlayerOnLeaderboard(address player) external view returns (bool) {
        return playerRanks[player] > 0;
    }
}

