const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function main() {
  const rpcUrl = process.env.SOMNIA_RPC_URL || 'https://dream-rpc.somnia.network';
  const privateKey = process.env.SOMNIA_PRIVATE_KEY;

  if (!privateKey) {
    console.error('Error: SOMNIA_PRIVATE_KEY is not defined in server/.env');
    process.exit(1);
  }

  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const wallet = new ethers.Wallet(privateKey, provider);
  console.log('Deploying contracts with the account:', wallet.address);

  // Load contract artifact
  const artifactPath = path.join(__dirname, '../artifacts/contracts/InvoiceRegistry.sol/InvoiceRegistry.json');
  if (!fs.existsSync(artifactPath)) {
    console.error('Error: Contract artifact not found. Please compile first using: npx hardhat compile');
    process.exit(1);
  }

  const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));

  // Create contract factory
  const factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode, wallet);
  
  console.log('Deploying InvoiceRegistry...');
  const contract = await factory.deploy();
  await contract.waitForDeployment();

  console.log('InvoiceRegistry deployed to:', await contract.getAddress());
  console.log('Salin address ini ke .env sebagai CONTRACT_ADDRESS');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
