const { ethers } = require('ethers');
const crypto = require('crypto');
require('dotenv').config();

const CONTRACT_ABI = [
  'function recordInvoice(string memory invoiceId, bytes32 dataHash) public',
  'function verifyInvoice(string memory invoiceId, bytes32 dataHash) public view returns (bool isValid, uint256 timestamp)',
  'function getRecord(string memory invoiceId) public view returns (tuple(string invoiceId, bytes32 dataHash, uint256 timestamp, address recorder, bool exists))',
  'function isRecorded(string memory invoiceId) public view returns (bool)',
  'function totalRecords() public view returns (uint256)',
  'event InvoiceRecorded(string indexed invoiceId, bytes32 indexed dataHash, address recorder, uint256 timestamp)'
];

const RPC_URL = process.env.SOMNIA_RPC_URL;
const PRIVATE_KEY = process.env.SOMNIA_PRIVATE_KEY;
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;
const EXPLORER_URL = process.env.SOMNIA_EXPLORER_URL || 'https://shannon-explorer.somnia.network';

let provider = null;
let wallet = null;
let contract = null;
let isMock = true;

if (RPC_URL && PRIVATE_KEY && CONTRACT_ADDRESS && CONTRACT_ADDRESS.startsWith('0x') && PRIVATE_KEY.startsWith('0x')) {
  try {
    provider = new ethers.JsonRpcProvider(RPC_URL);
    wallet = new ethers.Wallet(PRIVATE_KEY, provider);
    contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, wallet);
    isMock = false;
    console.log('Blockchain service configured for Somnia Testnet on contract:', CONTRACT_ADDRESS);
  } catch (error) {
    console.warn('Blockchain initialization failed, running in mock mode:', error.message);
  }
} else {
  console.log('Blockchain environment variables missing or invalid. Running in mock signing mode.');
}

// 1. Generate standard SHA-256 hash of invoice data
function generateInvoiceHash(invoiceData) {
  // Extract clean structured values to ensure hash consistency across changes
  const normalizedData = {
    invoiceNumber: invoiceData.invoiceNumber,
    clientName: invoiceData.clientName,
    clientEmail: invoiceData.clientEmail,
    issueDate: invoiceData.issueDate,
    dueDate: invoiceData.dueDate,
    subtotal: parseFloat(invoiceData.subtotal).toFixed(2),
    taxAmount: parseFloat(invoiceData.taxAmount).toFixed(2),
    total: parseFloat(invoiceData.total).toFixed(2),
    items: (invoiceData.items || []).map(item => ({
      description: item.description,
      quantity: parseFloat(item.quantity).toFixed(2),
      unitPrice: parseFloat(item.unitPrice).toFixed(2),
      amount: parseFloat(item.amount).toFixed(2)
    }))
  };

  // Sort keys for strict consistency
  const jsonString = JSON.stringify(normalizedData, Object.keys(normalizedData).sort());
  return '0x' + crypto.createHash('sha256').update(jsonString).digest('hex');
}

// 2. Record Invoice On-Chain
async function recordInvoiceOnChain(invoiceId, invoiceData) {
  const hash = generateInvoiceHash(invoiceData);
  
  if (isMock) {
    console.log(`[MOCK BLOCKCHAIN RECORD] Recording invoice: ${invoiceId} | Hash: ${hash}`);
    // Simulate mining latency
    await new Promise(resolve => setTimeout(resolve, 1500));
    const txHash = '0x' + crypto.randomBytes(32).toString('hex');
    const blockNumber = Math.floor(Math.random() * 500000) + 1000000;
    return {
      success: true,
      txHash,
      blockNumber,
      explorerUrl: `${EXPLORER_URL}/tx/${txHash}`
    };
  }

  try {
    const bytes32 = ethers.hexlify(ethers.getBytes(hash));
    console.log(`Recording invoice ${invoiceId} on Somnia with hash: ${hash}`);
    
    // Call recordInvoice function on smart contract
    const tx = await contract.recordInvoice(invoiceId, bytes32);
    const receipt = await tx.wait(1);
    
    return {
      success: true,
      txHash: receipt.hash,
      blockNumber: receipt.blockNumber,
      explorerUrl: `${EXPLORER_URL}/tx/${receipt.hash}`
    };
  } catch (error) {
    if (error.message.includes('Invoice already recorded')) {
      throw new Error('Invoice ini sudah pernah direcord ke blockchain');
    }
    throw new Error(`Somnia blockchain error: ${error.message}`);
  }
}

// 3. Verify Invoice On-Chain
async function verifyInvoiceOnChain(invoiceId, invoiceData) {
  const hash = generateInvoiceHash(invoiceData);

  if (isMock) {
    console.log(`[MOCK BLOCKCHAIN VERIFY] Verifying invoice: ${invoiceId} | Hash: ${hash}`);
    // Simulate retrieval
    await new Promise(resolve => setTimeout(resolve, 800));
    return {
      valid: true,
      timestamp: Math.floor(Date.now() / 1000) - 3600,
      recordedAt: new Date(Date.now() - 3600000).toISOString(),
      recorder: '0x1E3A8A0000000000000000000000000000008888',
      txHash: '0x' + crypto.randomBytes(32).toString('hex')
    };
  }

  try {
    const bytes32 = ethers.hexlify(ethers.getBytes(hash));
    const [isValid, timestamp] = await contract.verifyInvoice(invoiceId, bytes32);
    const record = await contract.getRecord(invoiceId);
    
    return {
      valid: isValid,
      timestamp: Number(timestamp),
      recordedAt: new Date(Number(timestamp) * 1000).toISOString(),
      recorder: record.recorder,
      txHash: null // Client is expected to fetch transaction hash from database
    };
  } catch (error) {
    throw new Error(`Verification blockchain error: ${error.message}`);
  }
}

// 4. Check If Recorded
async function checkIfRecorded(invoiceId) {
  if (isMock) {
    return false;
  }
  try {
    return await contract.isRecorded(invoiceId);
  } catch (error) {
    return false;
  }
}

module.exports = {
  generateInvoiceHash,
  recordInvoiceOnChain,
  verifyInvoiceOnChain,
  checkIfRecorded
};
