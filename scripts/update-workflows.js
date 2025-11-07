const fs = require("fs");
const path = require("path");

/**
 * Update Kwala Workflow Files with Deployed Contract Addresses
 * 
 * Usage:
 *   node update-workflows.js <deployment-file.json>
 * 
 * Example:
 *   node update-workflows.js ../../4_delivery/deployments/sepolia-1234567890.json
 */

async function main() {
  console.log("\n" + "=".repeat(70));
  console.log("🔄 UPDATING KWALA WORKFLOWS WITH CONTRACT ADDRESSES");
  console.log("=".repeat(70) + "\n");

  // Get deployment file from command line
  const deploymentFile = process.argv[2];
  
  if (!deploymentFile) {
    console.error("❌ Error: Please provide deployment file path");
    console.log("\n📝 Usage:");
    console.log("   node update-workflows.js <deployment-file.json>");
    console.log("\n📝 Example:");
    console.log("   node update-workflows.js ../../4_delivery/deployments/sepolia-1234567890.json");
    process.exit(1);
  }

  // Read deployment info
  console.log("📖 Reading deployment info from:", deploymentFile);
  let deploymentInfo;
  try {
    const fullPath = path.resolve(__dirname, deploymentFile);
    deploymentInfo = JSON.parse(fs.readFileSync(fullPath, "utf8"));
    console.log("   ✅ Deployment info loaded");
    console.log("   📋 Network:", deploymentInfo.network);
    console.log("   📋 Deployer:", deploymentInfo.deployer);
    console.log("   📋 Timestamp:", deploymentInfo.timestamp);
  } catch (error) {
    console.error("❌ Error reading deployment file:", error.message);
    process.exit(1);
  }

  // Extract contract addresses
  const { GameContract, LeaderboardContract, RewardContract } = deploymentInfo.contracts;
  console.log("\n📋 Contract Addresses:");
  console.log("   GameContract:        ", GameContract);
  console.log("   LeaderboardContract: ", LeaderboardContract);
  console.log("   RewardContract:      ", RewardContract);

  // Get chain ID for network
  const chainIds = {
    sepolia: "11155111",
    mumbai: "80001",
    arbitrumSepolia: "421614",
    hardhat: "31337"
  };
  
  const chainId = chainIds[deploymentInfo.network] || "11155111";
  console.log("   Chain ID:            ", chainId);

  // Workflow files to update
  const workflowsDir = path.join(__dirname, "../workflows");
  const workflowFiles = [
    "player-victory-reward.yaml",
    "quest-completion.yaml",
    "leaderboard-system.yaml",
    "achievement-system.yaml"
  ];

  console.log("\n🔄 Updating workflow files...\n");

  let updatedCount = 0;
  for (const filename of workflowFiles) {
    const filepath = path.join(workflowsDir, filename);
    
    if (!fs.existsSync(filepath)) {
      console.log(`   ⚠️  ${filename} not found, skipping`);
      continue;
    }

    console.log(`   📝 Updating ${filename}...`);
    
    try {
      let content = fs.readFileSync(filepath, "utf8");
      let modified = false;

      // Replace placeholder addresses
      const replacements = [
        { 
          old: /address: "0x0000000000000000000000000000000000000000" # GameContract/g,
          new: `address: "${GameContract}" # GameContract`
        },
        {
          old: /address: "0x0000000000000000000000000000000000000000" # LeaderboardContract/g,
          new: `address: "${LeaderboardContract}" # LeaderboardContract`
        },
        {
          old: /address: "0x0000000000000000000000000000000000000000" # RewardContract/g,
          new: `address: "${RewardContract}" # RewardContract`
        },
        // Also handle without comments
        {
          old: /GameContract_ADDRESS_HERE/g,
          new: GameContract
        },
        {
          old: /LeaderboardContract_ADDRESS_HERE/g,
          new: LeaderboardContract
        },
        {
          old: /RewardContract_ADDRESS_HERE/g,
          new: RewardContract
        },
        // Update chain ID
        {
          old: /chain_id: "11155111"/g,
          new: `chain_id: "${chainId}"`
        }
      ];

      for (const { old, new: newValue } of replacements) {
        if (content.match(old)) {
          content = content.replace(old, newValue);
          modified = true;
        }
      }

      if (modified) {
        // Create backup
        const backupPath = filepath + ".backup";
        fs.writeFileSync(backupPath, fs.readFileSync(filepath));
        
        // Write updated content
        fs.writeFileSync(filepath, content);
        console.log(`      ✅ Updated (backup saved to ${filename}.backup)`);
        updatedCount++;
      } else {
        console.log(`      ℹ️  No placeholders found, skipping`);
      }
    } catch (error) {
      console.log(`      ❌ Error: ${error.message}`);
    }
  }

  // Create updated workflows directory
  const updatedDir = path.join(__dirname, "../../4_delivery/workflows-updated");
  if (!fs.existsSync(updatedDir)) {
    fs.mkdirSync(updatedDir, { recursive: true });
  }

  // Copy updated workflows to delivery folder
  console.log("\n📦 Copying updated workflows to 4_delivery/workflows-updated/...");
  for (const filename of workflowFiles) {
    const sourcePath = path.join(workflowsDir, filename);
    const destPath = path.join(updatedDir, filename);
    
    if (fs.existsSync(sourcePath)) {
      fs.copyFileSync(sourcePath, destPath);
      console.log(`   ✅ Copied ${filename}`);
    }
  }

  // Create deployment summary
  const summaryPath = path.join(updatedDir, "DEPLOYMENT_INFO.md");
  const summary = `# Deployment Information

**Network:** ${deploymentInfo.network}  
**Chain ID:** ${chainId}  
**Deployer:** ${deploymentInfo.deployer}  
**Timestamp:** ${deploymentInfo.timestamp}

## Contract Addresses

\`\`\`
GameContract:        ${GameContract}
LeaderboardContract: ${LeaderboardContract}
RewardContract:      ${RewardContract}
\`\`\`

## Workflow Files Updated

${workflowFiles.map(f => `- ${f}`).join("\n")}

## Next Steps

1. **Upload workflows to Kwala platform:**
   - Go to https://app.kwala.com
   - Navigate to your workspace
   - Upload each workflow file from this directory

2. **Configure Kwala bot address:**
   \`\`\`bash
   # On the deployed network
   cast send ${RewardContract} \\
     "setKwalaBotAddress(address)" \\
     <KWALA_BOT_ADDRESS> \\
     --rpc-url <RPC_URL> \\
     --private-key <PRIVATE_KEY>
   \`\`\`

3. **Test workflows:**
   - Trigger events by interacting with contracts
   - Monitor Kwala dashboard for workflow executions
   - Verify rewards are distributed correctly

4. **Verify contracts on block explorer:**
   \`\`\`bash
   npm run verify:${deploymentInfo.network}
   \`\`\`

## Block Explorer Links

- GameContract: https://${deploymentInfo.network === 'mumbai' ? 'mumbai.polygonscan.com' : deploymentInfo.network + '.etherscan.io'}/address/${GameContract}
- LeaderboardContract: https://${deploymentInfo.network === 'mumbai' ? 'mumbai.polygonscan.com' : deploymentInfo.network + '.etherscan.io'}/address/${LeaderboardContract}
- RewardContract: https://${deploymentInfo.network === 'mumbai' ? 'mumbai.polygonscan.com' : deploymentInfo.network + '.etherscan.io'}/address/${RewardContract}
`;

  fs.writeFileSync(summaryPath, summary);
  console.log(`   ✅ Created DEPLOYMENT_INFO.md`);

  // Summary
  console.log("\n" + "=".repeat(70));
  console.log("✅ WORKFLOW UPDATE COMPLETE!");
  console.log("=".repeat(70));
  console.log(`\n📊 Summary:`);
  console.log(`   Updated workflows: ${updatedCount}/${workflowFiles.length}`);
  console.log(`   Output directory: 4_delivery/workflows-updated/`);
  console.log(`\n📝 Next steps:`);
  console.log(`   1. Review updated workflows in 4_delivery/workflows-updated/`);
  console.log(`   2. Upload workflows to Kwala platform`);
  console.log(`   3. Configure Kwala bot address in RewardContract`);
  console.log(`   4. Test workflows by triggering events`);
  console.log("=".repeat(70) + "\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Update failed:", error);
    process.exit(1);
  });

