const hre = require("hardhat");

async function main() {
  const PharmaChain = await hre.ethers.getContractFactory("PharmaChain");
  const pharmachain = await PharmaChain.deploy();
  await pharmachain.waitForDeployment();
  console.log("PharmaChain deployed to:", await pharmachain.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
