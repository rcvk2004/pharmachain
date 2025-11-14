import { BrowserProvider, Contract, Eip1193Provider } from "ethers"

// Minimal ABI extracted from PharmChain.sol
export const PHARMCHAIN_ABI = [
  "function MANUFACTURER_ROLE() view returns (bytes32)",
  "function DISTRIBUTOR_ROLE() view returns (bytes32)",
  "function PHARMACIST_ROLE() view returns (bytes32)",
  "function REGULATOR_ROLE() view returns (bytes32)",
  "function addManufacturer(address account)",
  "function addDistributor(address account)",
  "function addPharmacist(address account)",
  "function addRegulator(address account)",
  "function createBatch(string batchId,string drugName,string activeIngredient,uint256 quantity,uint256 manufacturedAt,uint256 expiresAt,string serialNumber,string qualityCheckStatus)",
  "function initiateTransfer(string batchId,address to,uint256 quantity,uint256 deadline)",
  "function acceptTransfer(string batchId)",
  "function cancelTransfer(string batchId)",
  "function dispense(string batchId,uint256 quantity)",
  "function getBatch(string batchId) view returns (string,string,string,uint256,uint256,uint256,string,string,address,uint8)",
  "event BatchCreated(bytes32 indexed batchKey,string batchId,address indexed manufacturer)",
  "event TransferInitiated(bytes32 indexed batchKey,address indexed from,address indexed to,uint256 quantity,uint256 deadline)",
  "event TransferAccepted(bytes32 indexed batchKey,address indexed to,uint256 quantity)",
  "event TransferCancelled(bytes32 indexed batchKey)",
  "event Dispensed(bytes32 indexed batchKey,address indexed pharmacist,uint256 quantity)"
]

export function getContractAddress(): string {
  const addr = process.env.NEXT_PUBLIC_PHARMCHAIN_ADDRESS || ""
  if (!addr) throw new Error("PharmChain address not set. Define NEXT_PUBLIC_PHARMCHAIN_ADDRESS.")
  return addr
}

export async function getSignerContract() {
  const eth = (globalThis as any).ethereum as Eip1193Provider | undefined
  if (!eth) throw new Error("No injected provider. Please install MetaMask.")
  const provider = new BrowserProvider(eth)
  await provider.send("eth_requestAccounts", [])
  const signer = await provider.getSigner()
  const contract = new Contract(getContractAddress(), PHARMCHAIN_ABI, signer)
  return { contract, signer }
}


