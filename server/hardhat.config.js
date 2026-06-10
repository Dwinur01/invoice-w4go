require('dotenv').config();

module.exports = {
  solidity: '0.8.19',
  networks: {
    somnia: {
      url: process.env.SOMNIA_RPC_URL || 'https://dream-rpc.somnia.network',
      chainId: 50312,
      accounts: process.env.SOMNIA_PRIVATE_KEY ? [process.env.SOMNIA_PRIVATE_KEY] : []
    }
  }
};
