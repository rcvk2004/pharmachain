Deployment to Sepolia (Hardhat + Flask web3.py)

This project uses a Flask backend (web3.py) to execute transactions on Sepolia and the frontend calls Flask endpoints. Follow these steps to deploy the Solidity contract and configure both frontend and backend.

1) Install Hardhat and dependencies (project root):
   npm i -D hardhat @nomicfoundation/hardhat-toolbox @openzeppelin/contracts

2) Create hardhat.config.ts (use your Alchemy/Infura Sepolia URL and deployer private key):
   import { HardhatUserConfig } from "hardhat/config";
   import "@nomicfoundation/hardhat-toolbox";
   const config: HardhatUserConfig = {
     solidity: "0.8.20",
     networks: {
       sepolia: {
         url: process.env.SEPOLIA_RPC_URL || "",
         accounts: process.env.SEPOLIA_PRIVATE_KEY ? [process.env.SEPOLIA_PRIVATE_KEY] : [],
       },
     },
   };
   export default config;

3) Example deploy script (scripts/deploy.ts):
   import { ethers } from "hardhat";
   async function main() {
     const [deployer] = await ethers.getSigners();
     const PharmChain = await ethers.getContractFactory("PharmChain");
     const pharm = await PharmChain.deploy(deployer.address);
     await pharm.deployed();
     console.log("PharmChain deployed:", pharm.address);
   }
   main().catch((e) => { console.error(e); process.exit(1); });

4) Deploy to Sepolia:
   npx hardhat run scripts/deploy.ts
   Copy the printed address; this is your PHARMCHAIN_ADDRESS.

5) Backend configuration (Flask web3.py):
   - Install Python dependencies (in your backend venv):
     pip install web3 eth-account
   - Set environment variables (example PowerShell):
     $env:WEB3_RPC_URL = "https://sepolia.infura.io/v3/<your-key>"
     $env:WEB3_PRIVATE_KEY = "0x<private-key-with-roles>"
     $env:WEB3_CHAIN_ID = "11155111"
     $env:PHARMCHAIN_ADDRESS = "0xYourDeployedAddress"
   - Start Flask (from backend directory root of this project):
     python backend/app.py

   The backend exposes:
     POST /api/chain/create_batch
     POST /api/chain/initiate_transfer
     POST /api/chain/accept_transfer
     POST /api/chain/dispense

6) Frontend configuration (optional):
   The modals call the Flask endpoints directly. If you also use client-side ethers helpers elsewhere, set:
   NEXT_PUBLIC_PHARMCHAIN_ADDRESS=0xYourDeployedAddress

7) Assign on-chain roles (required once):
   Only the DEFAULT_ADMIN (constructor admin) can grant roles.
   - Use Hardhat console or a small script to call:
     addManufacturer(0xManufacturerEOA)
     addDistributor(0xDistributorEOA)
     addPharmacist(0xPharmacistEOA)
     addRegulator(0xRegulatorEOA)

   Example (Hardhat console):
     npx hardhat console --network sepolia
     > const PharmChain = await ethers.getContractFactory("PharmChain");
     > const c = await PharmChain.attach("0xYourDeployedAddress");
     > await c.addManufacturer("0x...")
     > await c.addDistributor("0x...")
     > await c.addPharmacist("0x...")
     > await c.addRegulator("0x...")

8) Test the flow from the app UI:
   - Manufacturer modal: create batch (mints on-chain)
   - Distributor modal: initiate transfer (provide pharmacist 0x address in Notes)
   - Pharmacist modal: accept transfer (auto) and dispense
